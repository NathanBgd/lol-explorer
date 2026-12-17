import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import { Match, Rank } from '../../models/match.model';
import { DurationPipe } from '../../pipes/duration.pipe';
import { computePlayerStats } from '../../utils/player-stats';

/**
 * Bilan du joueur sur les parties affichées. Comme il reçoit la liste déjà filtrée,
 * les statistiques suivent les filtres (champion, rôle, résultat...) sans nouvelle requête.
 */
@Component({
  selector: 'app-player-stats',
  imports: [DecimalPipe, DurationPipe],
  templateUrl: './player-stats.html',
  styleUrl: './player-stats.css',
})
export class PlayerStats {
  matches = input.required<Match[]>();
  /** Rangs du joueur : le rang ne dépend pas des filtres, c'est celui de la saison. */
  ranks = input<Rank[]>([]);
  /** true quand des filtres masquent des parties : on le signale dans le titre. */
  filtered = input(false);
  selectMatch = output<Match>();

  stats = computed(() => computePlayerStats(this.matches()));

  winRate(wins: number, games: number): number {
    return Math.round((wins / Math.max(1, games)) * 100);
  }
}
