import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LocalStorageService } from '../../../core/storage/local-storage.service';

const STORAGE_KEY = 'favoriteCoinIds';

type FavoritesState = {
  ids: string[];
};

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly storage = inject(LocalStorageService);

  private readonly stateSubject = new BehaviorSubject<FavoritesState>({ ids: [] });
  readonly state$: Observable<FavoritesState> = this.stateSubject.asObservable();

  readonly ids$ = this.state$.pipe(map((s) => s.ids));

  constructor() {
    this.stateSubject.next({ ids: this.loadIds() });
  }

  add(id: string): void {
    const current = this.stateSubject.value.ids;
    if (current.includes(id)) {
      return;
    }

    const next = [...current, id];
    this.setIds(next);
  }

  remove(id: string): void {
    const next = this.stateSubject.value.ids.filter((x) => x !== id);
    this.setIds(next);
  }

  toggle(id: string): void {
    const current = this.stateSubject.value.ids;
    if (current.includes(id)) {
      this.remove(id);
      return;
    }

    this.add(id);
  }

  private setIds(ids: string[]): void {
    this.storage.setJson<string[]>(STORAGE_KEY, ids);
    this.stateSubject.next({ ids });
  }

  private loadIds(): string[] {
    const ids = this.storage.getJson<unknown>(STORAGE_KEY);
    if (!Array.isArray(ids)) {
      return ['bitcoin', 'ethereum', 'solana'];
    }

    return ids.filter((x): x is string => typeof x === 'string');
  }
}
