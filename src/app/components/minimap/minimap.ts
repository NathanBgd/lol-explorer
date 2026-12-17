import { Component, input } from '@angular/core';

import { MapPoint } from '../../models/match.model';

/**
 * La « position géographique » du sujet : les kills et les objectifs placés sur la minicarte,
 * d'après les coordonnées de la timeline Riot.
 */
@Component({
  selector: 'app-minimap',
  templateUrl: './minimap.html',
  styleUrl: './minimap.css',
})
export class Minimap {
  image = input.required<string>();
  mapName = input.required<string>();
  points = input.required<MapPoint[]>();
}
