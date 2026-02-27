import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../../../core/i18n/t.pipe';
import {
  ColumnDef,
  PaginationState,
  SortingState,
  Table,
  Updater,
  createColumnHelper,
  createTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/table-core';
import { FavoriteCoinRowVm } from '../../data-access/crypto-list.facade';

@Component({
  selector: 'app-favorite-coins-table',
  standalone: true,
  imports: [AsyncPipe, RouterLink, TranslatePipe],
  templateUrl: './favorite-coins-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoriteCoinsTableComponent {
  private readonly router = inject(Router);
  @Input({ required: true }) rows: FavoriteCoinRowVm[] = [];
  @Input({ required: true }) sorting: SortingState = [];
  @Input({ required: true }) pagination: PaginationState = { pageIndex: 0, pageSize: 10 };

  @Output() sortingChange = new EventEmitter<SortingState>();
  @Output() paginationChange = new EventEmitter<PaginationState>();
  @Output() remove = new EventEmitter<string>();

  private readonly columnHelper = createColumnHelper<FavoriteCoinRowVm>();

  readonly columns: Array<ColumnDef<FavoriteCoinRowVm, any>> = [
    this.columnHelper.accessor('symbol', {
      header: 'table.symbol',
      enableSorting: true
    }),
    this.columnHelper.accessor('priceUsd', {
      header: 'table.price_usd',
      enableSorting: true,
      cell: (info) => info.getValue()
    }),
    this.columnHelper.accessor('change1hPercent', {
      header: 'table.change_1h',
      enableSorting: true,
      cell: (info) => info.getValue()
    })
  ];

  get table(): Table<FavoriteCoinRowVm> {
    return createTable<FavoriteCoinRowVm>({
      data: this.rows,
      columns: this.columns,
      state: {
        sorting: this.sorting,
        columnPinning: {
          left: [],
          right: []
        },
        pagination: this.pagination
      },
      onStateChange: () => {
        return;
      },
      onSortingChange: (updater: Updater<SortingState>) => {
        const next = typeof updater === 'function' ? updater(this.sorting) : updater;
        this.sortingChange.emit(next);
      },
      onPaginationChange: (updater: Updater<PaginationState>) => {
        const next = typeof updater === 'function' ? updater(this.pagination) : updater;
        this.paginationChange.emit(next);
      },
      renderFallbackValue: null,
      getCoreRowModel: getCoreRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      getSortedRowModel: getSortedRowModel(),
      debugTable: false
    });
  }

  headerLabel(header: unknown): string {
    return typeof header === 'string' ? header : '';
  }

  toggleSort(columnId: string): void {
    const column = this.table.getColumn(columnId);
    if (!column?.getCanSort()) {
      return;
    }

    column.toggleSorting(column.getIsSorted() === 'asc');
  }

  removeClicked(id: string): void {
    this.remove.emit(id);
  }

  navigateToCoin(id: string): void {
    void this.router.navigate(['/coin', id]);
  }

  formatUsd(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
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
