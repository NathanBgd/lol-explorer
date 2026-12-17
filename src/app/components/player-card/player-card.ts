import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';

import { Player } from '../../models/match.model';
import { PLATFORMS } from '../../models/search.model';

/**
 * Carte du joueur : l'« auteur » des parties (icône, Riot ID, niveau, rangs).
 * Avec showChampions, affiche aussi ses champions les plus joués (« ses autres photos »).
 */
@Component({
  selector: 'app-player-card',
  imports: [DecimalPipe],
  templateUrl: './player-card.html',
  styleUrl: './player-card.css',
})
export class PlayerCard {
  player = input.required<Player>();
  showChampions = input(false);
  /** Sur la page de recherche, les rangs sont déjà dans le bloc de statistiques. */
  showRanks = input(true);

  platformLabel(): string {
    return PLATFORMS.find((p) => p.value === this.player().platform)?.label ?? '';
  }

  winRate(wins: number, losses: number): number {
    return Math.round((wins / Math.max(1, wins + losses)) * 100);
  }
}
