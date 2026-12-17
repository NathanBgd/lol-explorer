import { Service, computed, signal } from '@angular/core';

/** Limite de la clé de développement : 100 requêtes toutes les 2 minutes, pour chaque route Riot. */
export const REQUEST_LIMIT = 100;
const WINDOW_MS = 2 * 60 * 1000;
const STORAGE_KEY = 'lol-explorer.quota';

/** Fenêtre de 2 minutes d'une route : quand elle a commencé et combien de requêtes y sont parties. */
interface RouteWindow {
  start: number;
  count: number;
}

/**
 * Compte les requêtes envoyées à Riot pour afficher combien il en reste.
 * Riot donne ce chiffre dans ses en-têtes de réponse, mais le navigateur n'a pas le droit de les lire
 * (CORS) : on compte donc nous-mêmes. C'est une estimation (les autres onglets ou ordinateurs qui
 * utilisent la même clé ne sont pas comptés).
 *
 * Comme chez Riot (vérifié avec l'en-tête X-App-Rate-Limit-Count) : la fenêtre de 2 minutes démarre
 * à la première requête, et à la fin de la fenêtre le compte repart de zéro d'un coup.
 */
@Service()
export class RequestCounterService {
  /** Une fenêtre par route (euw1, europe, kr...). Gardé dans localStorage : recharger ne remet pas à zéro. */
  private windows = signal<Record<string, RouteWindow>>(readSavedWindows());

  /** Heure actuelle, mise à jour chaque seconde pour que le compte à rebours avance tout seul. */
  private now = signal(Date.now());

  /** La fenêtre en cours de la route la plus utilisée : c'est elle qui sera bloquée en premier. */
  private busiestWindow = computed(() => {
    const openWindows = Object.values(this.windows()).filter((w) => this.now() - w.start < WINDOW_MS);
    return openWindows.sort((a, b) => b.count - a.count)[0];
  });

  /** Requêtes encore possibles. */
  remaining = computed(() => Math.max(0, REQUEST_LIMIT - (this.busiestWindow()?.count ?? 0)));

  /** Secondes avant que le compteur revienne à 100 (0 si aucune fenêtre n'est en cours). */
  secondsBeforeReset = computed(() => {
    const window = this.busiestWindow();
    return window ? Math.ceil((window.start + WINDOW_MS - this.now()) / 1000) : 0;
  });

  constructor() {
    setInterval(() => this.now.set(Date.now()), 1000);
  }

  /** Appelé par RiotApiService à chaque requête envoyée. */
  record(url: string): void {
    // « https://europe.api.riotgames.com/... » → « europe »
    const route = new URL(url).hostname.split('.')[0];
    const now = Date.now();
    const current = this.windows()[route];
    const stillOpen = current && now - current.start < WINDOW_MS;

    // Fenêtre en cours : on ajoute 1. Sinon, une nouvelle fenêtre de 2 minutes commence maintenant.
    const updated = stillOpen ? { start: current.start, count: current.count + 1 } : { start: now, count: 1 };

    this.windows.set({ ...this.windows(), [route]: updated });
    this.now.set(now);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.windows()));
  }
}

function readSavedWindows(): Record<string, RouteWindow> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {}; // donnée abîmée : on repart de zéro
  }
}
