import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';

import { Match } from '../../models/match.model';
import { ImageStyle } from '../../models/search.model';
import { DurationPipe } from '../../pipes/duration.pipe';
import { FavoriteButton } from '../favorite-button/favorite-button';

/** Affichage « liste » : une carte par partie. La taille d'image choisie change la mise en page. */
@Component({
  selector: 'app-match-list',
  imports: [DatePipe, DecimalPipe, DurationPipe, FavoriteButton],
  templateUrl: './match-list.html',
  styleUrl: './match-list.css',
})
export class MatchList {
  matches = input.required<Match[]>();
  imageStyle = input<ImageStyle>('splash');
  selectMatch = output<Match>();
}
