import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatchDetailDialog } from '../../components/match-detail/match-detail';
import { MatchList } from '../../components/match-list/match-list';
import { Match } from '../../models/match.model';
import { FavoritesService } from '../../services/favorites.service';

/** Page « Favoris » : les parties gardées avec le cœur, même après avoir fermé le navigateur. */
@Component({
  selector: 'app-favorites-page',
  imports: [RouterLink, MatchList, MatchDetailDialog],
  templateUrl: './favorites-page.html',
})
export class FavoritesPage {
  favorites = inject(FavoritesService);
  selectedMatch = signal<Match | null>(null);
}
