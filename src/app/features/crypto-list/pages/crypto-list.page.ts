import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { SortingState, PaginationState } from '@tanstack/table-core';
import { map } from 'rxjs/operators';
import { CryptoListFacade } from '../data-access/crypto-list.facade';
import { FavoriteCoinsTableComponent } from '../ui/favorite-coins-table/favorite-coins-table.component';
import { ListPaginationControlsComponent } from '../ui/pagination-controls/pagination-controls.component';
import { TranslatePipe } from '../../../core/i18n/t.pipe';

@Component({
  standalone: true,
  templateUrl: './crypto-list.page.html',
  imports: [AsyncPipe, RouterLink, FavoriteCoinsTableComponent, ListPaginationControlsComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoListPage {
  private readonly facade = inject(CryptoListFacade);

  private readonly pageSize = 10;

  private readonly sortingSubject = new BehaviorSubject<SortingState>([
    { id: 'symbol', desc: false }
  ]);

  readonly sorting$ = this.sortingSubject.asObservable();

  private readonly paginationSubject = new BehaviorSubject<PaginationState>({
    pageIndex: 0,
    pageSize: this.pageSize
  });

  readonly pagination$ = this.paginationSubject.asObservable();
  readonly rows$ = this.facade.rows$;

  readonly stats$ = this.rows$.pipe(
    map((rows) => {
      const count = rows.length;
      const changes = rows.map((r) => r.change1hPercent).filter((x): x is number => x !== null);
      const avgChange = changes.length ? changes.reduce((a, b) => a + b, 0) / changes.length : null;

      const topMover = rows.reduce<null | { symbol: string; change1hPercent: number }>((best, r) => {
        if (r.change1hPercent === null) {
          return best;
        }
        if (!best || r.change1hPercent > best.change1hPercent) {
          return { symbol: r.symbol, change1hPercent: r.change1hPercent };
        }
        return best;
      }, null);

      return {
        count,
        avgChange,
        topMover
      };
    })
  );

  readonly pageCount$ = combineLatest([this.rows$, this.pagination$]).pipe(
    map(([rows, pagination]) => Math.max(1, Math.ceil(rows.length / pagination.pageSize)))
  );

  refresh(): void {
    this.facade.refresh();
  }

  setSorting(sorting: SortingState): void {
    this.sortingSubject.next(sorting);
    this.paginationSubject.next({ ...this.paginationSubject.value, pageIndex: 0 });
  }

  setPagination(pagination: PaginationState): void {
    this.paginationSubject.next(pagination);
  }

  setPageIndex(pageIndex: number): void {
    const current = this.paginationSubject.value;
    this.paginationSubject.next({ ...current, pageIndex });
  }

  remove(id: string): void {
    this.facade.removeFavorite(id);
  }

  formatPercent(value: number | null): string {
    if (value === null) {
      return '—';
    }

    return `${value.toFixed(2)}%`;
  }

  percentColorClass(value: number | null): string {
    if (value === null) {
      return 'text-slate-500 dark:text-slate-300';
    }

    return value >= 0 ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300';
  }
}
