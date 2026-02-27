import { AsyncPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../../../core/i18n/t.pipe';
import { SearchCoinVm } from '../../data-access/crypto-search.facade';

@Component({
  selector: 'app-search-results-list',
  standalone: true,
  imports: [AsyncPipe, RouterLink, TranslatePipe, NgOptimizedImage],
  templateUrl: './search-results-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchResultsListComponent {
  @Input({ required: true }) items: SearchCoinVm[] = [];
  @Output() toggleFavorite = new EventEmitter<string>();

  toggle(id: string): void {
    this.toggleFavorite.emit(id);
  }
}
