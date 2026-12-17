import { Service, signal } from '@angular/core';

import { SearchResult } from '../models/match.model';
import { SearchCriteria } from '../models/search.model';

/**
 * Garde la dernière recherche quand on change de page (Recherche ↔ Favoris) :
 * en revenant, le formulaire et les résultats sont toujours là.
 */
@Service()
export class SearchStateService {
  criteria = signal<SearchCriteria | null>(null);
  result = signal<SearchResult | null>(null);
}
