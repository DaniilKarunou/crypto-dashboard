import {AsyncPipe, NgOptimizedImage} from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../../../core/i18n/t.pipe';
import { MarketsCoinVm } from '../../data-access/markets-browse.facade';

@Component({
  selector: 'app-markets-results-list',
  standalone: true,
  imports: [AsyncPipe, RouterLink, TranslatePipe, NgOptimizedImage],
  templateUrl: './markets-results-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MarketsResultsListComponent {
  @Input({ required: true }) items: MarketsCoinVm[] = [];
  @Output() toggleFavorite = new EventEmitter<string>();

  toggle(id: string): void {
    this.toggleFavorite.emit(id);
  }

  formatUsd(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  formatCompactUsd(value: number | null): string {
    if (value === null) {
      return '—';
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(value);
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

  avatarText(symbol: string): string {
    const s = symbol.trim();
    if (s.length === 0) {
      return '?';
    }

    return s.slice(0, 1).toUpperCase();
  }
}
