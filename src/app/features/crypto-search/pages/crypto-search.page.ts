import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { CryptoSearchFacade } from '../data-access/crypto-search.facade';
import { TranslatePipe } from '../../../core/i18n/t.pipe';
import { SearchInputComponent } from '../ui/search-input/search-input.component';
import { SearchResultsListComponent } from '../ui/search-results-list/search-results-list.component';
import { PaginationControlsComponent } from '../ui/pagination-controls/pagination-controls.component';

@Component({
  standalone: true,
  templateUrl: './crypto-search.page.html',
  imports: [
    AsyncPipe,
    RouterLink,
    TranslatePipe,
    SearchInputComponent,
    SearchResultsListComponent,
    PaginationControlsComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoSearchPage {
  private readonly facade = inject(CryptoSearchFacade);

  private readonly defaultPageSize = 10;

  private readonly querySubject = new BehaviorSubject<string>('');
  readonly query$ = this.querySubject.asObservable();

  private readonly filterModeSubject = new BehaviorSubject<'all' | 'favorites'>('all');
  readonly filterMode$ = this.filterModeSubject.asObservable();

  private readonly pageIndexSubject = new BehaviorSubject<number>(0);
  readonly pageIndex$ = this.pageIndexSubject.asObservable();

  private readonly pageSizeSubject = new BehaviorSubject<number>(this.defaultPageSize);
  readonly pageSize$ = this.pageSizeSubject.asObservable();

  private readonly searchResults$ = this.facade.results$;
  private readonly searchFilteredResults$ = combineLatest([this.searchResults$, this.filterMode$]).pipe(
    map(([items, mode]) => (mode === 'favorites' ? items.filter((x) => x.isFavorite) : items))
  );
  private readonly searchTotalItems$ = this.searchFilteredResults$.pipe(map((items) => items.length));
  private readonly searchPageCount$ = combineLatest([this.searchFilteredResults$, this.pageSize$]).pipe(
    map(([items, pageSize]) => Math.max(1, Math.ceil(items.length / pageSize)))
  );
  private readonly searchPagedResults$ = combineLatest([
    this.searchFilteredResults$,
    this.pageIndex$,
    this.pageSize$
  ]).pipe(
    map(([items, pageIndex, pageSize]) => items.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize))
  );

  readonly searchItems$ = this.searchPagedResults$;

  readonly meta$ = combineLatest([this.query$, this.searchFilteredResults$, this.filterMode$]).pipe(
    map(([query, items, filterMode]) => {
      const trimmed = query.trim();
      const isTrending = trimmed.length === 0;
      const total = items.length;
      const favoritesInResults = items.filter((x) => x.isFavorite).length;

      return {
        isTrending,
        filterMode,
        total,
        favoritesInResults
      };
    })
  );

  readonly pageCount$ = this.searchPageCount$;
  readonly totalItems$ = this.searchTotalItems$;

  readonly status$ = this.facade.status$;
  readonly errorMessage$ = this.facade.errorMessage$;

  filtersOpen = false;

  setQuery(query: string): void {
    this.querySubject.next(query);
    this.pageIndexSubject.next(0);
    this.facade.setQuery(query);
  }

  setQuickQuery(query: string): void {
    this.setQuery(query);
  }

  clearQuery(): void {
    this.setQuery('');
  }

  setFilterMode(mode: 'all' | 'favorites'): void {
    this.filterModeSubject.next(mode);
    this.pageIndexSubject.next(0);
  }

  toggleFilters(): void {
    this.filtersOpen = !this.filtersOpen;
  }

  closeFilters(): void {
    this.filtersOpen = false;
  }

  clearFilters(): void {
    this.setFilterMode('all');
  }

  setPageIndex(pageIndex: number): void {
    this.pageIndexSubject.next(pageIndex);
  }

  setPageSize(pageSize: number): void {
    this.pageSizeSubject.next(pageSize);
    this.pageIndexSubject.next(0);
  }

  toggleFavorite(id: string): void {
    this.facade.toggleFavorite(id);
  }
}
