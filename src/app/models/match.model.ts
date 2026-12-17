import { Platform } from './search.model';

export interface Rank {
  /** « Classée Solo/Duo » */
  queue: string;
  /** « Diamant II » */
  tier: string;
  lp: number;
  wins: number;
  losses: number;
  /** Emblème du rang (image de CommunityDragon) */
  emblemUrl: string;
}

export interface ChampionMastery {
  name: string;
  imageUrl: string;
  level: number;
  points: number;
}

/** Le joueur recherché : l'« auteur » des parties. */
export interface Player {
  puuid: string;
  gameName: string;
  tagLine: string;
  platform: Platform;
  level: number | null;
  iconUrl: string;
  ranks: Rank[];
  /** Ses champions les plus joués : les « autres photos de l'auteur ». */
  topChampions: ChampionMastery[];
}

/** Une partie vue par le joueur recherché (carte de la liste, slider, favoris). */
export interface Match {
  matchId: string;
  platform: Platform;
  puuid: string;
  /** Riot ID du joueur : « Pseudo#TAG » */
  playerName: string;
  championName: string;
  images: { tile: string; loading: string; splash: string };
  win: boolean;
  /** Partie écourtée (un joueur absent au début) */
  remake: boolean;
  queueName: string;
  /** Date de fin de la partie (ms) */
  playedAt: number;
  durationSec: number;
  kills: number;
  deaths: number;
  assists: number;
  kda: number;
  cs: number;
  gold: number;
  damage: number;
  /** TOP, JUNGLE, MIDDLE, BOTTOM, UTILITY, ou '' en ARAM */
  role: string;
  /** URLs des images des objets */
  items: string[];
}

/** Ce que renvoie une recherche : le joueur et une page de parties. */
export interface SearchResult {
  player: Player;
  matches: Match[];
  page: number;
  hasNext: boolean;
}

export interface TeamPlayer {
  puuid: string;
  riotId: string;
  championName: string;
  championImage: string;
  champLevel: number;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  gold: number;
  damage: number;
  vision: number;
  items: string[];
  spells: string[];
  /** true pour le joueur recherché (ligne mise en avant) */
  isSearchedPlayer: boolean;
}

export interface Team {
  teamId: number;
  name: string;
  win: boolean;
  kills: number;
  objectives: { label: string; value: number }[];
  players: TeamPlayer[];
}

/** Un événement de la partie : l'équivalent des « commentaires » du sujet. */
export interface GameEvent {
  /** ms depuis le début de la partie */
  time: number;
  type: 'kill' | 'objective' | 'building';
  text: string;
  /** Équipe qui réalise l'action : 100 (bleue) ou 200 (rouge) */
  teamId: number;
  involvesPlayer: boolean;
  icon: string | null;
}

/** Un point sur la minicarte : l'équivalent de la « position géographique » du sujet. */
export interface MapPoint {
  /** Position en % de l'image */
  left: number;
  top: number;
  type: 'player-kill' | 'player-death' | 'kill' | 'objective';
  teamId: number;
  label: string;
}

/** Tout ce qu'affiche la fenêtre de détail. */
export interface MatchDetail {
  gameVersion: string;
  mapName: string;
  teams: Team[];
  events: GameEvent[];
  /** null si la carte n'est pas gérée (ex. Arena) ou sans timeline */
  mapImage: string | null;
  mapPoints: MapPoint[];
  /** Les très vieilles parties n'ont pas de timeline */
  hasTimeline: boolean;
}
