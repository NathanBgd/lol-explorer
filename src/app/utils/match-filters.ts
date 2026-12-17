import { Match } from '../models/match.model';
import { SearchFilters } from '../models/search.model';

/** Enlève accents, espaces, apostrophes et majuscules : « Vel'Koz » → « velkoz ». */
export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

/** « Ahri, Lee Sin » → ['ahri', 'leesin'] */
export function parseChampionList(text: string): string[] {
  return text
    .split(',')
    .map((name) => normalizeName(name))
    .filter((name) => name !== '');
}

/**
 * Filtres appliqués directement sur la page reçue, sans nouvelle requête :
 * l'API Riot ne sait filtrer que par file et par dates.
 */
export function filterMatches(matches: Match[], filters: SearchFilters): Match[] {
  const champions = parseChampionList(filters.champions);

  const result = matches.filter((match) => {
    if (filters.hideRemakes && match.remake) return false;
    if (filters.role !== 'all' && match.role !== filters.role) return false;
    if (filters.result === 'win' && !match.win) return false;
    if (filters.result === 'loss' && match.win) return false;
    if (champions.length > 0) {
      // « vel » trouve Vel'Koz : il suffit que le nom commence par ce qui est tapé.
      const name = normalizeName(match.championName);
      if (!champions.some((c) => name.startsWith(c))) return false;
    }
    return true;
  });

  // filter() a créé un nouveau tableau : on peut le trier sans toucher à la liste d'origine.
  switch (filters.sort) {
    case 'date-asc':
      return result.sort((a, b) => a.playedAt - b.playedAt);
    case 'kda-desc':
      return result.sort((a, b) => b.kda - a.kda);
    case 'damage-desc':
      return result.sort((a, b) => b.damage - a.damage);
    case 'gold-desc':
      return result.sort((a, b) => b.gold - a.gold);
    case 'duration-desc':
      return result.sort((a, b) => b.durationSec - a.durationSec);
    default:
      return result.sort((a, b) => b.playedAt - a.playedAt);
  }
}

/** Un champion joué sur la page, pour le filtre par champion. */
export interface PlayedChampion {
  name: string;
  image: string;
  games: number;
}

/** Champions joués dans une liste de parties, les plus joués d'abord. */
export function listPlayedChampions(matches: Match[]): PlayedChampion[] {
  const byName: Record<string, PlayedChampion> = {};
  for (const match of matches) {
    const champion = byName[match.championName] ?? { name: match.championName, image: match.images.tile, games: 0 };
    champion.games++;
    byName[match.championName] = champion;
  }
  return Object.values(byName).sort((a, b) => b.games - a.games || a.name.localeCompare(b.name));
}

/**
 * Ajoute un champion au texte du filtre, ou l'enlève s'il y est déjà.
 * toggleChampion('Ahri', "Vel'Koz") → "Ahri, Vel'Koz" ; toggleChampion("Ahri, Vel'Koz", "Vel'Koz") → 'Ahri'
 */
export function toggleChampion(text: string, champion: string): string {
  const names = text
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '');
  const isSelected = names.some((name) => normalizeName(name) === normalizeName(champion));

  const updated = isSelected ? names.filter((name) => normalizeName(name) !== normalizeName(champion)) : [...names, champion];
  return updated.join(', ');
}
