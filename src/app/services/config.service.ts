import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const STORAGE_KEY = 'lol-explorer.api-key';
const EXAMPLE_KEY = 'RGAPI-VOTRE-CLE';

/**
 * Configuration externalisée : la clé d'API Riot.
 * Elle n'est jamais dans le code. Elle vient soit :
 *  - du navigateur (saisie dans l'écran « Clé API », gardée dans le localStorage) ;
 *  - du fichier public/config.json, ignoré par git (modèle : public/config.example.json).
 * Si les deux existent, celle du navigateur passe en premier.
 */
@Service()
export class ConfigService {
  private http = inject(HttpClient);

  private fileKey = signal('');
  private browserKey = signal(localStorage.getItem(STORAGE_KEY) ?? '');

  /** Clé utilisée pour appeler Riot ('' si aucune). */
  apiKey = computed(() => this.browserKey() || this.fileKey());

  /** D'où vient la clé active (pour l'afficher). */
  keySource = computed(() => (this.browserKey() ? 'navigateur' : this.fileKey() ? 'config.json' : ''));

  /** Lit public/config.json. Appelée une seule fois au démarrage (voir app.config.ts). */
  async load(): Promise<void> {
    try {
      const config = await firstValueFrom(this.http.get<{ riotApiKey?: string }>('config.json'));
      const key = config.riotApiKey?.trim() ?? '';
      this.fileKey.set(key === EXAMPLE_KEY ? '' : key);
    } catch {
      // Pas de config.json : normal, la clé sera demandée à l'écran.
    }
  }

  saveBrowserKey(key: string): void {
    this.browserKey.set(key.trim());
    localStorage.setItem(STORAGE_KEY, key.trim());
  }

  clearBrowserKey(): void {
    this.browserKey.set('');
    localStorage.removeItem(STORAGE_KEY);
  }
}
