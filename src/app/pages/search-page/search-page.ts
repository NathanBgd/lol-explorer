import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Subscription, debounceTime } from 'rxjs';

import { ChampionFilter } from '../../components/champion-filter/champion-filter';
import { Filters } from '../../components/filters/filters';
import { MatchDetailDialog } from '../../components/match-detail/match-detail';
import { MatchList } from '../../components/match-list/match-list';
import { MatchSlider } from '../../components/match-slider/match-slider';
import { Pagination } from '../../components/pagination/pagination';
import { PlayerCard } from '../../components/player-card/player-card';
import { PlayerStats } from '../../components/player-stats/player-stats';
import { SearchBar } from '../../components/search-bar/search-bar';
import { Match, SearchResult } from '../../models/match.model';
import {
  ImageStyle,
  Platform,
  QueueFilter,
  RIOT_ID_PATTERN,
  ResultFilter,
  RoleFilter,
  SearchFilters,
  SortOrder,
  getApiSearchKey,
} from '../../models/search.model';
import { RiotApiService } from '../../services/riot-api.service';
import { SearchStateService } from '../../services/search-state.service';
import { getErrorMessage } from '../../utils/error-message';
import { filterMatches } from '../../utils/match-filters';

/** Validateur personnalisé : la date de début ne peut pas être après la date de fin. */
function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const min = group.get('minDate')?.value;
  const max = group.get('maxDate')?.value;
  // Les dates « yyyy-mm-dd » se comparent bien comme du texte.
  return min && max && min > max ? { dateRange: true } : null;
}

/**
 * Page de recherche. Elle contient LE formulaire réactif (recherche + filtres) :
 * la barre de recherche et les filtres en affichent chacun une partie.
 */
@Component({
  selector: 'app-search-page',
  imports: [ReactiveFormsModule, SearchBar, Filters, ChampionFilter, PlayerCard, PlayerStats, MatchList, MatchSlider, Pagination, MatchDetailDialog],
  templateUrl: './search-page.html',
  styleUrl: './search-page.css',
})
export class SearchPage {
  private riotApi = inject(RiotApiService);
  private formBuilder = inject(FormBuilder);
  private searchState = inject(SearchStateService);

  form = this.formBuilder.nonNullable.group({
    riotId: ['', [Validators.required, Validators.pattern(RIOT_ID_PATTERN)]],
    platform: ['euw1' as Platform],
    filters: this.formBuilder.nonNullable.group(
      {
        queue: ['all' as QueueFilter],
        minDate: [''],
        maxDate: [''],
        sort: ['date-desc' as SortOrder],
        hideRemakes: [true],
        champions: [''],
        role: ['all' as RoleFilter],
        result: ['all' as ResultFilter],
        imageStyle: ['splash' as ImageStyle],
      },
      { validators: dateRangeValidator },
    ),
  });

  result = signal<SearchResult | null>(null);
  loading = signal(false);
  errorMessage = signal('');
  selectedMatch = signal<Match | null>(null);
  viewMode = signal<'list' | 'slider'>('list');

  /** Valeur actuelle des filtres, en signal pour recalculer la liste affichée automatiquement. */
  filters = signal<SearchFilters>(this.form.controls.filters.getRawValue());

  /** Parties affichées : la page reçue de Riot, après les filtres locaux (champion, rôle, tri...). */
  visibleMatches = computed(() => filterMatches(this.result()?.matches ?? [], this.filters()));
  hiddenCount = computed(() => (this.result()?.matches.length ?? 0) - this.visibleMatches().length);

  /** Ce qui a été envoyé à Riot la dernière fois (joueur, file, dates). */
  private lastSearchKey = '';
  private currentPage = 1;
  private currentSearch?: Subscription;

  constructor() {
    // En revenant sur la page (depuis les favoris), on retrouve la dernière recherche.
    const previous = this.searchState.criteria();
    if (previous) {
      this.form.setValue(previous, { emitEvent: false });
      this.filters.set(previous.filters);
      this.result.set(this.searchState.result());
      this.lastSearchKey = getApiSearchKey(previous);
    }

    this.form.controls.filters.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.filters.set(this.form.controls.filters.getRawValue());
    });

    // Recherche pendant la frappe : on attend 500 ms sans frappe avant d'appeler Riot.
    // Si seul un filtre local a changé (tri, champion...), pas besoin de nouvelle requête.
    this.form.valueChanges.pipe(debounceTime(500), takeUntilDestroyed()).subscribe(() => {
      if (this.form.valid && getApiSearchKey(this.form.getRawValue()) !== this.lastSearchKey) {
        this.search(1);
      }
    });

    inject(DestroyRef).onDestroy(() => this.currentSearch?.unsubscribe());
  }

  /** Bouton « Rechercher » ou touche Entrée. */
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // affiche les messages d'erreur
      return;
    }
    this.search(1);
  }

  search(page: number): void {
    const criteria = this.form.getRawValue();
    this.lastSearchKey = getApiSearchKey(criteria);
    this.currentPage = page;
    this.loading.set(true);
    this.errorMessage.set('');

    // Si une recherche précédente n'est pas finie, on l'annule : sa réponse arriverait trop tard.
    this.currentSearch?.unsubscribe();
    this.currentSearch = this.riotApi.searchMatches(criteria, page).subscribe({
      next: (result) => {
        // Nouveau joueur : il ne joue pas les mêmes champions, on vide le filtre par champion.
        if (this.result()?.player.puuid !== result.player.puuid) {
          this.setChampions('');
        }
        this.result.set(result);
        this.loading.set(false);
        this.searchState.criteria.set(this.form.getRawValue());
        this.searchState.result.set(result);
      },
      error: (error) => {
        this.errorMessage.set(getErrorMessage(error));
        this.loading.set(false);
        this.lastSearchKey = ''; // pour pouvoir relancer la même recherche
      },
    });
  }

  retry(): void {
    this.search(this.currentPage);
  }

  goToPage(page: number): void {
    this.search(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Clic sur un joueur d'exemple. */
  tryExample(riotId: string, platform: Platform): void {
    this.form.patchValue({ riotId, platform });
    this.submit();
  }

  /** Clic sur une puce du filtre par champion : on met à jour le champ du formulaire. */
  setChampions(value: string): void {
    this.form.controls.filters.controls.champions.setValue(value);
  }

  resetFilters(): void {
    this.form.controls.filters.reset();
  }
}
