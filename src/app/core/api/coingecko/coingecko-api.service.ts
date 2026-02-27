import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, map, mergeMap, of, retry, throwError, timer, Observable } from 'rxjs';
import {
  CoinGeckoMarketCoinDto,
  CoinGeckoSearchCoinDto,
  CoinGeckoTrendingCoinItemDto,
  CoinGeckoCategoryDto,
  CoinGeckoCategoryListItemDto
} from './types';

export type {
  CoinGeckoMarketCoinDto,
  CoinGeckoSearchCoinDto,
  CoinGeckoTrendingCoinItemDto,
  CoinGeckoCategoryDto,
  CoinGeckoCategoryListItemDto
};

@Injectable({ providedIn: 'root' })
export class CoinGeckoApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.coingecko.com/api/v3';
  private readonly cacheTtlMs = 60_000; // 1 minute
  private readonly cache = new Map<string, { value: unknown; expiresAt: number }>();

  getMarkets(vsCurrency = 'usd', page = 1, perPage = 20): Observable<CoinGeckoMarketCoinDto[]> {
    const params = new HttpParams()
      .set('vs_currency', vsCurrency)
      .set('page', page.toString())
      .set('per_page', perPage.toString())
      .set('order', 'market_cap_desc')
      .set('sparkline', 'false')
      .set('price_change_percentage', '1h,24h');

    return this.get<CoinGeckoMarketCoinDto[]>('/coins/markets', params);
  }

  search(query: string): Observable<CoinGeckoSearchCoinDto[]> {
    const params = new HttpParams().set('query', query);
    return this.get<{ coins: CoinGeckoSearchCoinDto[] }>('/search', params).pipe(
      map(response => response.coins || [])
    );
  }

  getTrending(): Observable<CoinGeckoTrendingCoinItemDto[]> {
    return this.get<{ coins: CoinGeckoTrendingCoinItemDto[] }>('/search/trending').pipe(
      map(response => response.coins || [])
    );
  }

  getCategories(): Observable<CoinGeckoCategoryListItemDto[]> {
    return this.get<CoinGeckoCategoryListItemDto[]>('/coins/categories/list');
  }

  getCoinsByCategory(categoryId: string): Observable<CoinGeckoMarketCoinDto[]> {
    const params = new HttpParams()
      .set('vs_currency', 'usd')
      .set('category', categoryId)
      .set('order', 'market_cap_desc')
      .set('per_page', '20')
      .set('sparkline', 'false')
      .set('price_change_percentage', '1h,24h');

    return this.get<CoinGeckoMarketCoinDto[]>('/coins/markets', params);
  }

  getMarketsByIds(ids: string[], vsCurrency = 'usd'): Observable<CoinGeckoMarketCoinDto[]> {
    const params = new HttpParams()
      .set('vs_currency', vsCurrency)
      .set('ids', ids.join(','))
      .set('order', 'market_cap_desc')
      .set('per_page', ids.length.toString())
      .set('sparkline', 'false')
      .set('price_change_percentage', '1h,24h');

    return this.get<CoinGeckoMarketCoinDto[]>('/coins/markets', params);
  }

  getMarketChart(coinId: string, vsCurrency = 'usd', days = 7): Observable<{ prices: [number, number][] }> {
    const params = new HttpParams()
      .set('vs_currency', vsCurrency)
      .set('days', days.toString())
      .set('interval', 'hourly');

    return this.get<{ prices: [number, number][] }>(`/coins/${coinId}/market_chart`, params);
  }

  searchCoins(query: string): Observable<{ coins: CoinGeckoSearchCoinDto[] }> {
    const params = new HttpParams().set('query', query);
    return this.get<{ coins: CoinGeckoSearchCoinDto[] }>('/search', params);
  }

  private get<T>(path: string, params?: HttpParams): Observable<T> {
    const url = `${this.baseUrl}${path}`;
    const cacheKey = this.cacheKey(url, params);
    const cached = this.cache.get(cacheKey);
    const now = Date.now();

    if (cached && cached.expiresAt > now) {
      return of(cached.value as T);
    }

    return this.http.get<T>(url, params ? { params } : {}).pipe(
      retry({
        count: 3,
        delay: (error, retryIndex) => {
          const status = error instanceof HttpErrorResponse ? error.status : null;
          if (status !== 429 || retryIndex >= 2) {
            throw error;
          }
          const delayMs = retryIndex === 0 ? 1000 : 2000;
          return timer(delayMs);
        }
      }),
      catchError((err) => throwError(() => err)),
      mergeMap((value) => {
        this.cache.set(cacheKey, { expiresAt: Date.now() + this.cacheTtlMs, value });
        return of(value);
      })
    );
  }

  private cacheKey(url: string, params?: HttpParams): string {
    const serialized = params ? params.toString() : '';
    return `${url}?${serialized}`;
  }
}
