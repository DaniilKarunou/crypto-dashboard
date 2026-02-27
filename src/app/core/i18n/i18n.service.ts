import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {BehaviorSubject, combineLatest, Observable} from 'rxjs';
import { map, shareReplay, switchMap } from 'rxjs/operators';
import { LocalStorageService } from '../storage/local-storage.service';

export type LanguageCode = 'en' | 'pl';
type TranslationDict = Record<string, string>;

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(LocalStorageService);

  private readonly lang$ = new BehaviorSubject<LanguageCode>(this.loadLang());

  private readonly translations$ = this.lang$.pipe(
    switchMap(lang =>
      this.http.get<TranslationDict>(`assets/i18n/${lang}.json`)
    ),
    shareReplay(1)
  );

  readonly vm$ = combineLatest({
    lang: this.lang$,
    dict: this.translations$
  });

  setLanguage(lang: LanguageCode): void {
    this.storage.setJson('language', lang);
    this.lang$.next(lang);
  }

  translate$(key: string): Observable<string> {
    return this.translations$.pipe(
      map(dict => dict[key] ?? key)
    );
  }

  private loadLang(): LanguageCode {
    const v = this.storage.getJson('language');
    return v === 'pl' || v === 'en' ? v : 'en';
  }
}
