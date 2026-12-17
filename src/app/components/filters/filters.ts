import { Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { IMAGE_STYLES, QUEUES, RESULTS, ROLES, SORT_ORDERS } from '../../models/search.model';

/** Champs de filtrage : le sous-groupe « filters » du formulaire de la page de recherche. */
@Component({
  selector: 'app-filters',
  imports: [ReactiveFormsModule],
  templateUrl: './filters.html',
  styleUrl: './filters.css',
})
export class Filters {
  group = input.required<FormGroup>();
  resetFilters = output<void>();

  queues = QUEUES;
  sortOrders = SORT_ORDERS;
  roles = ROLES;
  results = RESULTS;
  imageStyles = IMAGE_STYLES;

  /** Date du jour (yyyy-mm-dd) : pas de date dans le futur. */
  today = new Date().toISOString().slice(0, 10);
}
