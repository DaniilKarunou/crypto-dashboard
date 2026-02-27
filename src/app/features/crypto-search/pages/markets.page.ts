import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { combineLatest, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslatePipe } from '../../../core/i18n/t.pipe';
import { MarketsBrowseFacade, MarketsOrder } from '../data-access/markets-browse.facade';
import { MarketsResultsListComponent } from '../ui/markets-results-list/markets-results-list.component';
import { PaginationControlsComponent } from '../ui/pagination-controls/pagination-controls.component';

@Component({
  standalone: true,
  templateUrl: './markets.page.html',
  imports: [AsyncPipe, RouterLink, TranslatePipe, MarketsResultsListComponent, PaginationControlsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MarketsPage {
  private readonly facade = inject(MarketsBrowseFacade);

  readonly categories$ = this.facade.categories$;
  readonly order$ = this.facade.order$;
  readonly categoryId$ = this.facade.categoryId$;

  readonly pageIndex$ = this.facade.pageIndex$;
  readonly pageSize$ = this.facade.pageSize$;

  readonly items$ = this.facade.coins$;
  readonly status$ = this.facade.status$;
  readonly errorMessage$ = this.facade.errorMessage$;

  readonly meta$ = combineLatest([
    this.items$,
    this.categories$,
    this.categoryId$,
    this.order$
  ]).pipe(
    map(([items, categories, categoryId, order]) => {
      const favoritesInView = items.filter((x) => x.isFavorite).length;
      const categoryName =
        categoryId === null ? null : categories.find((c) => c.id === categoryId)?.name ?? null;

      return {
        itemsCount: items.length,
        favoritesInView,
        categoryId,
        categoryName,
        order
      };
    })
  );

  readonly pageCount$ = combineLatest([this.items$, this.pageIndex$, this.pageSize$]).pipe(
    map(([items, pageIndex, pageSize]) => {
      const hasNext = items.length === pageSize;
      return hasNext ? pageIndex + 2 : pageIndex + 1;
    })
  );

  readonly totalItems$ = of(-1);

  filtersOpen = false;

  toggleFilters(): void {
    this.filtersOpen = !this.filtersOpen;
  }

  closeFilters(): void {
    this.filtersOpen = false;
  }

  clearFilters(): void {
    this.facade.setCategoryId(null);
    this.facade.setOrder('market_cap_desc');
  }

  setQuickOrder(order: MarketsOrder): void {
    this.facade.setOrder(order);
  }

  setOrder(order: MarketsOrder): void {
    this.facade.setOrder(order);
  }

  setCategoryId(categoryId: string): void {
    this.facade.setCategoryId(categoryId === '' ? null : categoryId);
  }

  setPageIndex(pageIndex: number): void {
    this.facade.setPageIndex(pageIndex);
  }

  setPageSize(pageSize: number): void {
    this.facade.setPageSize(pageSize);
  }

  toggleFavorite(id: string): void {
    this.facade.toggleFavorite(id);
  }
}
