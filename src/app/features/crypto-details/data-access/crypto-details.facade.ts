import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { catchError, distinctUntilChanged, map, shareReplay, startWith, switchMap } from 'rxjs/operators';
import { CoinGeckoApiService } from '../../../core/api/coingecko/coingecko-api.service';

export type CryptoTimeframe = '1h' | '24h' | '7d';

export type CryptoDetailsHeaderVm = {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  priceUsd: number;
  marketCap?: number;
  totalVolume?: number;
  high24h?: number;
  low24h?: number;
  ath?: number;
  atl?: number;
  marketCapRank?: number;
  change1hPercent: number | null;
  change24hPercent: number | null;
  change7dPercent: number | null;
};

export type CryptoPricePointVm = {
  timestampMs: number;
  priceUsd: number;
};

export type CryptoChartStateVm = {
  timeframe: CryptoTimeframe;
  points: CryptoPricePointVm[];
  loading: boolean;
};

@Injectable({ providedIn: 'root' })
export class CryptoDetailsFacade {
  private readonly coinIdSubject = new BehaviorSubject<string | null>(null);
  readonly coinId$ = this.coinIdSubject.asObservable().pipe(distinctUntilChanged());

  private readonly timeframeSubject = new BehaviorSubject<CryptoTimeframe>('24h');
  readonly timeframe$ = this.timeframeSubject.asObservable().pipe(distinctUntilChanged());

  readonly header$: Observable<CryptoDetailsHeaderVm | null> = this.coinId$.pipe(
    switchMap((id) => {
      if (id === null) {
        return of(null);
      }

      return this.api
        .getMarketsByIds([id])
        .pipe(
          map((coins) => coins[0] ?? null),
          map((coin) => {
            if (coin === null) {
              return null;
            }

            return {
              id: coin.id,
              symbol: coin.symbol.toUpperCase(),
              name: coin.name,
              image: coin.image,
              priceUsd: coin.current_price,
              marketCap: coin.market_cap,
              totalVolume: coin.total_volume,
              high24h: coin.high_24h,
              low24h: coin.low_24h,
              ath: coin.ath,
              atl: coin.atl,
              marketCapRank: coin.market_cap_rank,
              change1hPercent: coin.price_change_percentage_1h_in_currency ?? null,
              change24hPercent: coin.price_change_percentage_24h_in_currency ?? null,
              change7dPercent: coin.price_change_percentage_7d_in_currency ?? null
            };
          }),
          catchError(() => of(null))
        );
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly chartState$: Observable<CryptoChartStateVm> = combineLatest([this.coinId$, this.timeframe$]).pipe(
    switchMap(([id, timeframe]) => {
      if (id === null) {
        return of({ timeframe, points: [], loading: false });
      }

      return this.api
        .getMarketChart(id, 'usd', this.daysFor(timeframe))
        .pipe(
          map((res) => ({
            timeframe,
            points: res.prices.map(([timestampMs, priceUsd]) => ({ timestampMs, priceUsd })),
            loading: false
          })),
          startWith({ timeframe, points: [], loading: true }),
          catchError(() => of({ timeframe, points: [], loading: false }))
        );
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor(private readonly api: CoinGeckoApiService) {}

  setCoinId(id: string): void {
    this.coinIdSubject.next(id);
  }

  setTimeframe(timeframe: CryptoTimeframe): void {
    this.timeframeSubject.next(timeframe);
  }

  private daysFor(timeframe: CryptoTimeframe): 1 | 7 | 30 {
    switch (timeframe) {
      case '1h':
        return 1;
      case '24h':
        return 1;
      case '7d':
        return 7;
    }
  }
}
