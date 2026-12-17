import { Routes } from '@angular/router';

import { FavoritesPage } from './pages/favorites-page/favorites-page';
import { SearchPage } from './pages/search-page/search-page';

export const routes: Routes = [
  { path: '', component: SearchPage, title: 'LoL Explorer' },
  { path: 'favoris', component: FavoritesPage, title: 'Favoris · LoL Explorer' },
  // Adresse inconnue : retour à l'accueil.
  { path: '**', redirectTo: '' },
];
