import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/crypto-list/pages/crypto-list.page').then((m) => m.CryptoListPage)
  },
  {
    path: 'search',
    loadComponent: () =>
      import('./features/crypto-search/pages/crypto-search.page').then((m) => m.CryptoSearchPage)
  },
  {
    path: 'markets',
    loadComponent: () =>
      import('./features/crypto-search/pages/markets.page').then((m) => m.MarketsPage)
  },
  {
    path: 'coin/:id',
    loadComponent: () =>
      import('./features/crypto-details/pages/crypto-details.page').then(
        (m) => m.CryptoDetailsPage
      )
  },
  {
    path: '**',
    redirectTo: ''
  }
];
