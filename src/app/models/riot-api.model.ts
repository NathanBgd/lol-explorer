/**
 * Forme des réponses brutes de l'API Riot et de Data Dragon.
 * On ne type que les champs utilisés. Doc : https://developer.riotgames.com/apis
 */

/** account-v1 */
export interface RiotAccount {
  puuid: string;
  gameName: string;
  tagLine: string;
}

/** summoner-v4 */
export interface RiotSummoner {
  profileIconId: number;
  summonerLevel: number;
}

/** league-v4 */
export interface RiotLeagueEntry {
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}

/** champion-mastery-v4 */
export interface RiotMastery {
  championId: number;
  championLevel: number;
  championPoints: number;
}

/** match-v5 : un des 10 joueurs d'une partie */
export interface RiotParticipant {
  participantId: number;
  puuid: string;
  riotIdGameName: string;
  riotIdTagline: string;
  championId: number;
  championName: string;
  champLevel: number;
  teamId: number;
  teamPosition: string;
  win: boolean;
  gameEndedInEarlySurrender: boolean;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  goldEarned: number;
  totalDamageDealtToChampions: number;
  visionScore: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  summoner1Id: number;
  summoner2Id: number;
}

/** match-v5 : /lol/match/v5/matches/{matchId} */
export interface RiotMatch {
  metadata: { matchId: string };
  info: {
    gameCreation: number;
    gameEndTimestamp?: number;
    gameDuration: number;
    gameVersion: string;
    mapId: number;
    queueId: number;
    participants: RiotParticipant[];
    teams: {
      teamId: number;
      win: boolean;
      objectives?: Record<string, { kills: number }>;
    }[];
  };
}

/** Un événement de la timeline (seuls les types affichés sont détaillés). */
export interface RiotEvent {
  type: string;
  timestamp: number;
  killerId?: number;
  victimId?: number;
  assistingParticipantIds?: number[];
  position?: { x: number; y: number };
  /** ELITE_MONSTER_KILL */
  monsterType?: string;
  monsterSubType?: string;
  killerTeamId?: number;
  /** BUILDING_KILL : équipe à qui appartenait le bâtiment détruit */
  teamId?: number;
  buildingType?: string;
  laneType?: string;
}

/** match-v5 : /lol/match/v5/matches/{matchId}/timeline */
export interface RiotTimeline {
  info: {
    frames: { events: RiotEvent[] }[];
  };
}

/** Data Dragon : champion.json et summoner.json */
export interface DataDragonList {
  data: Record<string, { id: string; key: string; name: string }>;
}
