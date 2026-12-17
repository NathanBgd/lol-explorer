/**
 * Statistiques du joueur sur une liste de parties (celles affichées après les filtres).
 * Fonction simple, sans HTTP : facile à tester.
 */
import { Match } from '../models/match.model';
import { kdaRatio } from './match-mapper';

export interface ChampionStats {
  name: string;
  image: string;
  games: number;
  wins: number;
}

export interface PlayerStats {
  games: number;
  wins: number;
  losses: number;
  winRate: number; // en %
  kills: number; // moyennes par partie
  deaths: number;
  assists: number;
  kda: number;
  csPerMinute: number;
  damage: number;
  gold: number;
  durationSec: number;
  bestMatch: Match;
  champions: ChampionStats[]; // les plus joués d'abord
}

/** null s'il n'y a aucune partie à compter. Les remakes sont ignorés (parties écourtées, pas significatives). */
export function computePlayerStats(matches: Match[]): PlayerStats | null {
  const games = matches.filter((m) => !m.remake);
  if (games.length === 0) return null;

  const total = (value: (m: Match) => number) => games.reduce((sum, m) => sum + value(m), 0);
  const average = (value: (m: Match) => number) => total(value) / games.length;

  const wins = games.filter((m) => m.win).length;
  const minutes = total((m) => m.durationSec) / 60;

  // Regroupe les parties par champion.
  const byChampion: Record<string, ChampionStats> = {};
  for (const m of games) {
    const champion = byChampion[m.championName] ?? { name: m.championName, image: m.images.tile, games: 0, wins: 0 };
    champion.games++;
    if (m.win) champion.wins++;
    byChampion[m.championName] = champion;
  }

  return {
    games: games.length,
    wins,
    losses: games.length - wins,
    winRate: Math.round((wins / games.length) * 100),
    kills: average((m) => m.kills),
    deaths: average((m) => m.deaths),
    assists: average((m) => m.assists),
    // KDA global (total des kills et assistances / total des morts), plus juste qu'une moyenne de KDA.
    kda: kdaRatio(total((m) => m.kills), total((m) => m.deaths), total((m) => m.assists)),
    csPerMinute: total((m) => m.cs) / minutes,
    damage: average((m) => m.damage),
    gold: average((m) => m.gold),
    durationSec: Math.round(average((m) => m.durationSec)),
    bestMatch: [...games].sort((a, b) => b.kda - a.kda)[0],
    champions: Object.values(byChampion).sort((a, b) => b.games - a.games),
  };
}
