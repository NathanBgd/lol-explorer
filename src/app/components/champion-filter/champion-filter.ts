import { Component, computed, input, output } from '@angular/core';

import { Match } from '../../models/match.model';
import { listPlayedChampions, normalizeName, parseChampionList, toggleChampion } from '../../utils/match-filters';

/**
 * Filtre par champion en un clic : une puce par champion joué sur la page.
 * Il modifie le même champ « champions » du formulaire que la zone de texte des filtres
 * (value / valueChange), donc les deux restent toujours d'accord.
 */
@Component({
  selector: 'app-champion-filter',
  templateUrl: './champion-filter.html',
  styleUrl: './champion-filter.css',
})
export class ChampionFilter {
  /** Toutes les parties de la page (avant filtres), pour proposer tous les champions joués. */
  matches = input.required<Match[]>();
  /** Valeur actuelle du champ « champions » (ex. « Ahri, Vel'Koz »). */
  value = input.required<string>();
  valueChange = output<string>();

  champions = computed(() => listPlayedChampions(this.matches()));
  private selected = computed(() => parseChampionList(this.value()));

  isSelected(name: string): boolean {
    return this.selected().includes(normalizeName(name));
  }

  toggle(name: string): void {
    this.valueChange.emit(toggleChampion(this.value(), name));
  }
}
