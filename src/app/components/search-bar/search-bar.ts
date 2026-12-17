import { Component, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { PLATFORMS, Platform } from '../../models/search.model';

/** Joueurs connus, pour essayer l'application en un clic. */
const EXAMPLES = [
  { riotId: 'LeakMyTentacles#FNC', platform: 'euw1', label: "LeakMyTentacles, Vel'Koz (EUW)" },
  { riotId: 'G2 Caps#1323', platform: 'euw1', label: 'Caps (EUW)' },
  { riotId: 'Hide on bush#KR1', platform: 'kr', label: 'Faker (KR)' },
] as const;

/**
 * Barre de recherche : région + Riot ID.
 * Les deux champs appartiennent au formulaire de la page de recherche (reçus en input).
 */
@Component({
  selector: 'app-search-bar',
  imports: [ReactiveFormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  riotId = input.required<FormControl<string>>();
  platform = input.required<FormControl<Platform>>();
  example = output<{ riotId: string; platform: Platform }>();

  platforms = PLATFORMS;
  examples = EXAMPLES;
}
