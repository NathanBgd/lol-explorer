import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DataDragonList } from '../models/riot-api.model';

const CDN = 'https://ddragon.leagueoflegends.com';

/**
 * Data Dragon : le site public de Riot avec les noms et les images du jeu (pas besoin de clé).
 * Les listes des champions et des sorts sont chargées une fois au démarrage.
 */
@Service()
export class DataDragonService {
  private http = inject(HttpClient);

  /** Version du jeu, remplacée au démarrage par la plus récente. */
  version = '16.24.1';

  /** id du champion (ex. 161) → identifiant d'image (« Velkoz ») et nom français (« Vel'Koz ») */
  private champions = new Map<number, { key: string; name: string }>();
  /** id du sort d'invocateur → identifiant d'image (« SummonerFlash ») */
  private spells = new Map<number, string>();

  async load(): Promise<void> {
    try {
      const versions = await firstValueFrom(this.http.get<string[]>(`${CDN}/api/versions.json`));
      this.version = versions[0];

      const [champions, spells] = await Promise.all([
        firstValueFrom(this.http.get<DataDragonList>(`${CDN}/cdn/${this.version}/data/fr_FR/champion.json`)),
        firstValueFrom(this.http.get<DataDragonList>(`${CDN}/cdn/${this.version}/data/fr_FR/summoner.json`)),
      ]);
      for (const c of Object.values(champions.data)) {
        this.champions.set(Number(c.key), { key: c.id, name: c.name });
      }
      for (const s of Object.values(spells.data)) {
        this.spells.set(Number(s.key), s.id);
      }
    } catch {
      // Data Dragon injoignable : on garde la version par défaut,
      // et les noms des champions viendront directement des données de Riot.
    }
  }

  /** Nom français et identifiant d'image d'un champion. `fallbackKey` sert si le champion est inconnu. */
  getChampion(championId: number, fallbackKey: string): { key: string; name: string } {
    return this.champions.get(championId) ?? { key: fallbackKey, name: fallbackKey };
  }

  championImages(key: string): { tile: string; loading: string; splash: string } {
    return {
      tile: `${CDN}/cdn/${this.version}/img/champion/${key}.png`,
      loading: `${CDN}/cdn/img/champion/loading/${key}_0.jpg`,
      splash: `${CDN}/cdn/img/champion/splash/${key}_0.jpg`,
    };
  }

  spellUrl(spellId: number): string | null {
    const key = this.spells.get(spellId);
    return key ? `${CDN}/cdn/${this.version}/img/spell/${key}.png` : null;
  }

  itemUrl(itemId: number): string {
    return `${CDN}/cdn/${this.version}/img/item/${itemId}.png`;
  }

  profileIconUrl(iconId: number): string {
    return `${CDN}/cdn/${this.version}/img/profileicon/${iconId}.png`;
  }

  mapUrl(mapId: number): string {
    return `${CDN}/cdn/${this.version}/img/map/map${mapId}.png`;
  }
}
