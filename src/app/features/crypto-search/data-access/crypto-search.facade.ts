import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, finalize, map, shareReplay, switchMap } from 'rxjs/operators';
import {
  CoinGeckoApiService,
  CoinGeckoSearchCoinDto,
  CoinGeckoTrendingCoinItemDto
} from '../../../core/api/coingecko/coingecko-api.service';
import { FavoritesService } from '../../favorites/data-access/favorites.service';

export type SearchCoinVm = {
  id: string;
  name: string;
  symbol: string;
  thumbUrl: string;
  marketCapRank: number | null;
  isFavorite: boolean;
};

@Injectable({ providedIn: 'root' })
export class CryptoSearchFacade {
  private readonly api = inject(CoinGeckoApiService);
  private readonly favorites = inject(FavoritesService);

  private readonly statusSubject = new BehaviorSubject<'idle' | 'loading' | 'error'>('idle');
  readonly status$ = this.statusSubject.asObservable();

  private readonly errorMessageSubject = new BehaviorSubject<string | null>(null);
  readonly errorMessage$ = this.errorMessageSubject.asObservable();

  private readonly querySubject = new BehaviorSubject<string>('');
  readonly query$ = this.querySubject.asObservable();

  private readonly queryTrimmed$ = this.query$.pipe(
    map((q) => q.trim()),
    debounceTime(250),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly favoriteIds$ = this.favorites.ids$.pipe(shareReplay({ bufferSize: 1, refCount: true }));

  private readonly rawResults$: Observable<Array<CoinGeckoSearchCoinDto | CoinGeckoTrendingCoinItemDto>> =
    this.queryTrimmed$.pipe(
      switchMap((q) => {
        this.statusSubject.next('loading');
        this.errorMessageSubject.next(null);

        if (q.length === 0) {
          return this.api.getTrending().pipe(
            map((coins) => coins),
            catchError((err: unknown) => {
              const message = err instanceof Error ? err.message : 'Trending request failed';
              this.statusSubject.next('error');
              this.errorMessageSubject.next(message);
              return of([]);
            }),
            finalize(() => {
              if (this.statusSubject.value !== 'error') {
                this.statusSubject.next('idle');
              }
            })
          );
        }

        return this.api.searchCoins(q).pipe(
          map((res) => res.coins),
          catchError((err: unknown) => {
            const message = err instanceof Error ? err.message : 'Search request failed';
            this.statusSubject.next('error');
            this.errorMessageSubject.next(message);
            return of([]);
          }),
          finalize(() => {
            if (this.statusSubject.value !== 'error') {
              this.statusSubject.next('idle');
            }
          })
        );
      }),
      shareReplay({ bufferSize: 1, refCount: true })
    );

  readonly results$: Observable<SearchCoinVm[]> = combineLatest([this.rawResults$, this.favoriteIds$]).pipe(
    map(([items, favorites]) =>
      items.map((dto) => {
        if ('thumb' in dto) {
          return this.toVm(dto as CoinGeckoSearchCoinDto, favorites);
        }

        return this.toVmFromTrending(dto as CoinGeckoTrendingCoinItemDto, favorites);
      })
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  setQuery(query: string): void {
    this.querySubject.next(query);
  }

  toggleFavorite(id: string): void {
    this.favorites.toggle(id);
  }

  private toVm(dto: CoinGeckoSearchCoinDto, favorites: string[]): SearchCoinVm {
    return {
      id: dto.id,
      name: dto.name,
      symbol: dto.symbol.toUpperCase(),
      thumbUrl: dto.thumb ?? '',
      marketCapRank: dto.market_cap_rank ?? null,
      isFavorite: favorites.includes(dto.id)
    };
  }

  private toVmFromTrending(dto: CoinGeckoTrendingCoinItemDto, favorites: string[]): SearchCoinVm {
    return this.toVm(dto as CoinGeckoSearchCoinDto, favorites);
  }
}
