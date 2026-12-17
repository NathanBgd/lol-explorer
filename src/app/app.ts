import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { ApiKeyForm } from './components/api-key-form/api-key-form';
import { ConfigService } from './services/config.service';
import { FavoritesService } from './services/favorites.service';
import { REQUEST_LIMIT, RequestCounterService } from './services/request-counter.service';

/** Composant racine : en-tête, page de la route courante, pied de page. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ApiKeyForm],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  config = inject(ConfigService);
  favorites = inject(FavoritesService);
  requestCounter = inject(RequestCounterService);
  requestLimit = REQUEST_LIMIT;

  /** true quand l'utilisateur a cliqué sur « Clé API » pour la changer. */
  editingKey = signal(false);
}
