import { DatePipe, DecimalPipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit, inject, input, output, signal, viewChild } from '@angular/core';

import { GameEvent, Match, MatchDetail, Player } from '../../models/match.model';
import { ClockPipe } from '../../pipes/clock.pipe';
import { DurationPipe } from '../../pipes/duration.pipe';
import { RiotApiService } from '../../services/riot-api.service';
import { getErrorMessage } from '../../utils/error-message';
import { FavoriteButton } from '../favorite-button/favorite-button';
import { Minimap } from '../minimap/minimap';
import { PlayerCard } from '../player-card/player-card';

/**
 * Fenêtre de détail d'une partie (balise <dialog> : Échap la ferme, le reste de la page est bloqué).
 * Ce qu'on sait déjà de la partie s'affiche tout de suite, le reste arrive après les requêtes.
 */
@Component({
  selector: 'app-match-detail',
  imports: [DatePipe, DecimalPipe, DurationPipe, ClockPipe, FavoriteButton, Minimap, PlayerCard],
  templateUrl: './match-detail.html',
  styleUrl: './match-detail.css',
})
export class MatchDetailDialog implements OnInit, AfterViewInit {
  private riotApi = inject(RiotApiService);

  match = input.required<Match>();
  closed = output<void>();

  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  detail = signal<MatchDetail | null>(null);
  player = signal<Player | null>(null);
  loading = signal(true);
  errorMessage = signal('');

  /** Filtre du fil de la partie : tout, seulement le joueur, ou seulement les objectifs. */
  eventFilter = signal<'all' | 'player' | 'objectives'>('all');

  /** ngOnInit : on charge les données dès que le composant est créé. */
  ngOnInit(): void {
    this.load();
  }

  /** ngAfterViewInit : la balise <dialog> existe maintenant dans la page, on peut l'ouvrir. */
  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.riotApi.getMatchDetail(this.match()).subscribe({
      next: (result) => {
        this.detail.set(result.detail);
        this.player.set(result.player);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set(getErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  filteredEvents(): GameEvent[] {
    const events = this.detail()?.events ?? [];
    if (this.eventFilter() === 'player') return events.filter((e) => e.involvesPlayer);
    if (this.eventFilter() === 'objectives') return events.filter((e) => e.type !== 'kill');
    return events;
  }

  close(): void {
    // close() déclenche l'événement (close) du <dialog>, qui prévient la page.
    this.dialog().nativeElement.close();
  }

  /** Un clic sur le fond sombre (en dehors du contenu) ferme aussi la fenêtre. */
  onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }
}
