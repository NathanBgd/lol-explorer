import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input, linkedSignal, output } from '@angular/core';

import { Match } from '../../models/match.model';
import { DurationPipe } from '../../pipes/duration.pipe';
import { FavoriteButton } from '../favorite-button/favorite-button';

/**
 * Affichage « slider » : une partie à la fois en grand, avec des flèches,
 * des vignettes et les flèches ← → du clavier.
 */
@Component({
  selector: 'app-match-slider',
  imports: [DatePipe, DecimalPipe, DurationPipe, FavoriteButton],
  templateUrl: './match-slider.html',
  styleUrl: './match-slider.css',
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class MatchSlider {
  matches = input.required<Match[]>();
  selectMatch = output<Match>();

  /** Position de la partie affichée. linkedSignal : revient à 0 quand la liste change. */
  index = linkedSignal({ source: this.matches, computation: () => 0 });

  current(): Match | undefined {
    return this.matches()[this.index()];
  }

  previous(): void {
    const count = this.matches().length;
    this.index.set((this.index() - 1 + count) % count); // après la première, on revient à la dernière
  }

  next(): void {
    this.index.set((this.index() + 1) % this.matches().length);
  }

  onKeydown(event: KeyboardEvent): void {
    // Pas de défilement si une fenêtre de détail est ouverte ou si on écrit dans un champ.
    const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement;
    if (typing || document.querySelector('dialog[open]')) return;

    if (event.key === 'ArrowLeft') this.previous();
    if (event.key === 'ArrowRight') this.next();
  }
}
