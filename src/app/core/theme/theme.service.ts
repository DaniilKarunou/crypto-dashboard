import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LocalStorageService } from '../storage/local-storage.service';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'themeMode';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storage = inject(LocalStorageService);
  private readonly modeSubject = new BehaviorSubject<ThemeMode>('dark');

  constructor(
    @Inject(DOCUMENT) private readonly document: Document
  ) {
    const initial = this.loadMode();
    this.modeSubject.next(initial);
    this.applyMode(this.modeSubject.value);
  }

  toggle(): void {
    this.setMode(this.modeSubject.value === 'dark' ? 'light' : 'dark');
  }

  setMode(mode: ThemeMode): void {
    this.storage.setJson(STORAGE_KEY, mode);
    this.modeSubject.next(mode);
    this.applyMode(mode);
  }

  private applyMode(mode: ThemeMode): void {
    const root = this.document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
      return;
    }

    root.classList.remove('dark');
  }

  private loadMode(): ThemeMode {
    const stored = this.storage.getJson<unknown>(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }

    return 'dark';
  }
}
