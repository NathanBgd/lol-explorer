import { Service, computed, signal } from '@angular/core';

import { Match } from '../models/match.model';

const STORAGE_KEY = 'lol-explorer.favoris';

/** Parties favorites, gardées dans le navigateur (localStorage) d'une visite à l'autre. */
@Service()
export class FavoritesService {
  items = signal<Match[]>(this.read());
  count = computed(() => this.items().length);

  isFavorite(match: Match): boolean {
    return this.items().some((m) => sameMatch(m, match));
  }

  toggle(match: Match): void {
    if (this.isFavorite(match)) {
      this.items.update((items) => items.filter((m) => !sameMatch(m, match)));
    } else {
      this.items.update((items) => [match, ...items]);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items()));
  }

  private read(): Match[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return []; // contenu illisible : on repart de zéro
    }
  }
}

/** Même partie ET même joueur (une partie peut être favorite pour deux joueurs différents). */
function sameMatch(a: Match, b: Match): boolean {
  return a.matchId === b.matchId && a.puuid === b.puuid;
}
