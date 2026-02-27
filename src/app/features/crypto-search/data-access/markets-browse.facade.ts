import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { catchError, distinctUntilChanged, finalize, map, shareReplay, switchMap } from 'rxjs/operators';
import {
  CoinGeckoApiService,
  CoinGeckoMarketCoinDto
} from '../../../core/api/coingecko/coingecko-api.service';
import { FavoritesService } from '../../favorites/data-access/favorites.service';

export type MarketsOrder = 'market_cap_desc' | 'volume_desc';

export type MarketsCoinVm = {
  id: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  priceUsd: number;
  volumeUsd: number | null;
  change1hPercent: number | null;
  marketCapRank: number | null;
  isFavorite: boolean;
};

export type CategoryOptionVm = {
  id: string;
  name: string;
};

@Injectable({ providedIn: 'root' })
export class MarketsBrowseFacade {
  private readonly api = inject(CoinGeckoApiService);
  private readonly favorites = inject(FavoritesService);

  private readonly statusSubject = new BehaviorSubject<'idle' | 'loading' | 'error'>('idle');
  readonly status$ = this.statusSubject.asObservable();

  private readonly errorMessageSubject = new BehaviorSubject<string | null>(null);
  readonly errorMessage$ = this.errorMessageSubject.asObservable();

  private readonly categoryIdSubject = new BehaviorSubject<string | null>(null);
  readonly categoryId$ = this.categoryIdSubject.asObservable().pipe(distinctUntilChanged());

  private readonly orderSubject = new BehaviorSubject<MarketsOrder>('market_cap_desc');
  readonly order$ = this.orderSubject.asObservable().pipe(distinctUntilChanged());

  private readonly pageIndexSubject = new BehaviorSubject<number>(0);
  readonly pageIndex$ = this.pageIndexSubject.asObservable().pipe(distinctUntilChanged());

  private readonly pageSizeSubject = new BehaviorSubject<number>(20);
  readonly pageSize$ = this.pageSizeSubject.asObservable().pipe(distinctUntilChanged());

  readonly categories$: Observable<CategoryOptionVm[]> = this.api.getCategories().pipe(
    map((items) => items.map((x) => ({ id: x.category_id, name: x.name }))),
    catchError(() => of([])),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  private readonly rawCoins$: Observable<CoinGeckoMarketCoinDto[]> = combineLatest([
    this.categoryId$,
    this.order$,
    this.pageIndex$,
    this.pageSize$
  ]).pipe(
    switchMap(([categoryId, _, pageIndex, pageSize]) => {
      this.statusSubject.next('loading');
      this.errorMessageSubject.next(null);

      if (categoryId) {
        return this.api
          .getCoinsByCategory(categoryId)
          .pipe(
          catchError((err: unknown) => {
            const message = err instanceof Error ? err.message : 'Markets request failed';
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

      return this.api
        .getMarkets('usd', pageIndex + 1, pageSize)
        .pipe(
          catchError((err: unknown) => {
            const message = err instanceof Error ? err.message : 'Markets request failed';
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

  readonly coins$: Observable<MarketsCoinVm[]> = combineLatest([
    this.rawCoins$,
    this.favorites.ids$
  ]).pipe(
    map(([coins, favoriteIds]) => coins.map((c) => this.toVm(c, favoriteIds))),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  setCategoryId(categoryId: string | null): void {
    this.categoryIdSubject.next(categoryId);
    this.pageIndexSubject.next(0);
  }

  setOrder(order: MarketsOrder): void {
    this.orderSubject.next(order);
    this.pageIndexSubject.next(0);
  }

  setPageIndex(pageIndex: number): void {
    this.pageIndexSubject.next(Math.max(0, pageIndex));
  }

  setPageSize(pageSize: number): void {
    if (!Number.isFinite(pageSize) || pageSize <= 0) {
      return;
    }

    this.pageSizeSubject.next(pageSize);
    this.pageIndexSubject.next(0);
  }

  toggleFavorite(id: string): void {
    this.favorites.toggle(id);
  }

  private toVm(dto: CoinGeckoMarketCoinDto, favoriteIds: string[]): MarketsCoinVm {
    return {
      id: dto.id,
      name: dto.name,
      symbol: dto.symbol.toUpperCase(),
      imageUrl: dto.image ?? null,
      priceUsd: dto.current_price,
      volumeUsd: dto.total_volume ?? null,
      change1hPercent: dto.price_change_percentage_1h_in_currency ?? null,
      marketCapRank: (dto as unknown as { market_cap_rank?: number | null }).market_cap_rank ?? null,
      isFavorite: favoriteIds.includes(dto.id)
    };
  }
}
