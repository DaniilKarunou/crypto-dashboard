import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, shareReplay, switchMap } from 'rxjs/operators';
import { CoinGeckoApiService, CoinGeckoMarketCoinDto } from '../../../core/api/coingecko/coingecko-api.service';
import { FavoritesService } from '../../favorites/data-access/favorites.service';

export type FavoriteCoinRowVm = {
  id: string;
  symbol: string;
  priceUsd: number;
  change1hPercent: number | null;
};

@Injectable({ providedIn: 'root' })
export class CryptoListFacade {
  private readonly api = inject(CoinGeckoApiService);
  private readonly favorites = inject(FavoritesService);

  private readonly refreshSubject = new BehaviorSubject<void>(undefined);
  readonly refresh$ = this.refreshSubject.asObservable();

  readonly favoriteIds$ = this.favorites.ids$.pipe(
    map((ids) => [...ids].sort((a, b) => a.localeCompare(b))),
    distinctUntilChanged((a, b) => a.join(',') === b.join(',')),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  private readonly favoriteIdsDebounced$ = this.favoriteIds$.pipe(
    debounceTime(300),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly rows$: Observable<FavoriteCoinRowVm[]> = combineLatest([
    this.favoriteIdsDebounced$,
    this.refresh$
  ]).pipe(
    switchMap(([ids]) => {
      if (ids.length === 0) {
        return of([]);
      }

      return this.api
        .getMarketsByIds(ids)
        .pipe(
          map((coins) => this.mapRows(coins, ids)),
          catchError(() => of([]))
        );
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  refresh(): void {
    this.refreshSubject.next(undefined);
  }

  removeFavorite(id: string): void {
    this.favorites.remove(id);
  }

  private mapRows(coins: CoinGeckoMarketCoinDto[], ids: string[]): FavoriteCoinRowVm[] {
    const byId = new Map(coins.map((c) => [c.id, c]));

    return ids
      .map((id) => byId.get(id))
      .filter((c): c is CoinGeckoMarketCoinDto => c !== undefined)
      .map((c) => ({
        id: c.id,
        symbol: c.symbol.toUpperCase(),
        priceUsd: c.current_price,
        change1hPercent: c.price_change_percentage_1h_in_currency ?? null
      }));
  }
}
