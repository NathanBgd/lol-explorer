import { Component, inject, input } from '@angular/core';

import { Match } from '../../models/match.model';
import { FavoritesService } from '../../services/favorites.service';

/** Cœur pour ajouter ou retirer une partie des favoris. */
@Component({
  selector: 'app-favorite-button',
  templateUrl: './favorite-button.html',
  styleUrl: './favorite-button.css',
})
export class FavoriteButton {
  private favorites = inject(FavoritesService);

  match = input.required<Match>();

  isFavorite(): boolean {
    return this.favorites.isFavorite(this.match());
  }

  toggle(event: MouseEvent): void {
    // Le bouton est posé sur une carte cliquable : on évite d'ouvrir aussi le détail.
    event.stopPropagation();
    this.favorites.toggle(this.match());
  }
}
