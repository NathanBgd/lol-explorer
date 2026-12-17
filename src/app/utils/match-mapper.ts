/**
 * Conversion des réponses brutes de Riot vers les modèles de l'application.
 * Ce sont des fonctions simples (sans HTTP) : faciles à lire et à tester.
 */
import { GameEvent, MapPoint, Match, MatchDetail, Rank, Team, TeamPlayer } from '../models/match.model';
import { RiotEvent, RiotLeagueEntry, RiotMatch, RiotParticipant, RiotTimeline } from '../models/riot-api.model';
import { Platform } from '../models/search.model';
import { DataDragonService } from '../services/data-dragon.service';

const QUEUE_NAMES: Record<number, string> = {
  400: 'Normale (Draft)',
  420: 'Classée Solo/Duo',
  430: 'Normale (Aveugle)',
  440: 'Classée Flex',
  450: 'ARAM',
  490: 'Partie rapide',
  700: 'Clash',
  900: 'URF',
  1700: 'Arena',
  2400: 'ARAM Mayhem',
};

const TIERS: Record<string, string> = {
  IRON: 'Fer',
  BRONZE: 'Bronze',
  SILVER: 'Argent',
  GOLD: 'Or',
  PLATINUM: 'Platine',
  EMERALD: 'Émeraude',
  DIAMOND: 'Diamant',
  MASTER: 'Maître',
  GRANDMASTER: 'Grand Maître',
  CHALLENGER: 'Challenger',
};

export function queueName(queueId: number): string {
  return QUEUE_NAMES[queueId] ?? `File n°${queueId}`;
}

/** (kills + assistances) / morts, sans diviser par 0. */
export function kdaRatio(kills: number, deaths: number, assists: number): number {
  return (kills + assists) / Math.max(1, deaths);
}

/** 754000 ms → « 12:34 » */
export function formatClock(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Emblèmes des rangs : CommunityDragon (copie publique des fichiers du jeu, Data Dragon ne les a pas). */
const EMBLEM_URL = 'https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-emblem';

const QUEUE_ORDER = ['RANKED_SOLO_5x5', 'RANKED_FLEX_SR'];

/** Rangs classés en français, Solo/Duo en premier. */
export function toRanks(entries: RiotLeagueEntry[]): Rank[] {
  const queues: Record<string, string> = { RANKED_SOLO_5x5: 'Classée Solo/Duo', RANKED_FLEX_SR: 'Classée Flex' };

  return entries
    .filter((entry) => queues[entry.queueType])
    .sort((a, b) => QUEUE_ORDER.indexOf(a.queueType) - QUEUE_ORDER.indexOf(b.queueType))
    .map((entry) => {
      const tier = TIERS[entry.tier] ?? entry.tier;
      // Maître, Grand Maître et Challenger n'ont pas de division (I, II...).
      const noDivision = ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(entry.tier);
      return {
        queue: queues[entry.queueType],
        tier: noDivision ? tier : `${tier} ${entry.rank}`,
        lp: entry.leaguePoints,
        wins: entry.wins,
        losses: entry.losses,
        emblemUrl: `${EMBLEM_URL}/emblem-${entry.tier.toLowerCase()}.png`,
      };
    });
}

function riotIdOf(p: RiotParticipant): string {
  return p.riotIdTagline ? `${p.riotIdGameName}#${p.riotIdTagline}` : p.riotIdGameName;
}

function itemsOf(p: RiotParticipant, dd: DataDragonService): string[] {
  const ids = [p.item0, p.item1, p.item2, p.item3, p.item4, p.item5, p.item6];
  return ids.filter((id) => id > 0).map((id) => dd.itemUrl(id));
}

/** Une partie, vue par le joueur recherché. null s'il n'est pas dans la partie (ne devrait pas arriver). */
export function toMatch(riotMatch: RiotMatch, puuid: string, platform: Platform, dd: DataDragonService): Match | null {
  const p = riotMatch.info.participants.find((participant) => participant.puuid === puuid);
  if (!p) return null;

  const info = riotMatch.info;
  const champion = dd.getChampion(p.championId, p.championName);

  return {
    matchId: riotMatch.metadata.matchId,
    platform,
    puuid,
    playerName: riotIdOf(p),
    championName: champion.name,
    images: dd.championImages(champion.key),
    win: p.win,
    remake: p.gameEndedInEarlySurrender,
    queueName: queueName(info.queueId),
    playedAt: info.gameEndTimestamp ?? info.gameCreation + info.gameDuration * 1000,
    durationSec: info.gameDuration,
    kills: p.kills,
    deaths: p.deaths,
    assists: p.assists,
    kda: kdaRatio(p.kills, p.deaths, p.assists),
    cs: p.totalMinionsKilled + p.neutralMinionsKilled,
    gold: p.goldEarned,
    damage: p.totalDamageDealtToChampions,
    role: p.teamPosition,
    items: itemsOf(p, dd),
  };
}

// ---------------------------------------------------------------------------
// Détail d'une partie
// ---------------------------------------------------------------------------

const TEAM_NAMES: Record<number, string> = { 100: 'Équipe bleue', 200: 'Équipe rouge' };

const OBJECTIVES: Record<string, string> = {
  dragon: 'Dragons',
  horde: 'Larves',
  riftHerald: 'Hérauts',
  baron: 'Barons',
  tower: 'Tours',
  inhibitor: 'Inhibiteurs',
};

const MONSTERS: Record<string, string> = {
  DRAGON: 'un dragon',
  BARON_NASHOR: 'le Baron Nashor',
  RIFTHERALD: 'le Héraut de la Faille',
  HORDE: 'une Larve du Néant',
  ATAKHAN: 'Atakhan',
};

/**
 * Limites des coordonnées de jeu de chaque carte (doc Riot), pour placer les points sur l'image.
 * 11 = Faille de l'invocateur, 12 = Abîme hurlant (ARAM).
 */
const MAPS: Record<number, { name: string; maxX: number; maxY: number }> = {
  11: { name: "Faille de l'invocateur", maxX: 14870, maxY: 14980 },
  12: { name: 'Abîme hurlant', maxX: 12849, maxY: 12858 },
};

function toTeams(riotMatch: RiotMatch, puuid: string, dd: DataDragonService): Team[] {
  return riotMatch.info.teams.map((team) => {
    const members = riotMatch.info.participants.filter((p) => p.teamId === team.teamId);

    const players = members.map((p): TeamPlayer => {
      const champion = dd.getChampion(p.championId, p.championName);
      return {
        puuid: p.puuid,
        riotId: riotIdOf(p),
        championName: champion.name,
        championImage: dd.championImages(champion.key).tile,
        champLevel: p.champLevel,
        kills: p.kills,
        deaths: p.deaths,
        assists: p.assists,
        cs: p.totalMinionsKilled + p.neutralMinionsKilled,
        gold: p.goldEarned,
        damage: p.totalDamageDealtToChampions,
        vision: p.visionScore,
        items: itemsOf(p, dd),
        spells: [dd.spellUrl(p.summoner1Id), dd.spellUrl(p.summoner2Id)].filter((url) => url !== null),
        isSearchedPlayer: p.puuid === puuid,
      };
    });

    // Seuls les objectifs présents dans les données (ils changent selon les saisons).
    const objectives = Object.keys(OBJECTIVES)
      .filter((key) => team.objectives?.[key])
      .map((key) => ({ label: OBJECTIVES[key], value: team.objectives?.[key]?.kills ?? 0 }));

    return {
      teamId: team.teamId,
      name: TEAM_NAMES[team.teamId] ?? `Équipe ${team.teamId}`,
      win: team.win,
      kills: members.reduce((total, p) => total + p.kills, 0),
      objectives,
      players,
    };
  });
}

/** Coordonnées du jeu → position en % sur l'image (l'axe y du jeu monte, celui de l'écran descend). */
function toMapPosition(position: { x: number; y: number }, mapId: number): { left: number; top: number } {
  const map = MAPS[mapId];
  return {
    left: Math.min(100, Math.max(0, (position.x / map.maxX) * 100)),
    top: Math.min(100, Math.max(0, 100 - (position.y / map.maxY) * 100)),
  };
}

/** Transforme les événements de la timeline en fil de la partie + points sur la carte. */
function toEvents(
  riotMatch: RiotMatch,
  timeline: RiotTimeline,
  puuid: string,
  dd: DataDragonService,
): { events: GameEvent[]; points: MapPoint[] } {
  const participants = riotMatch.info.participants;
  const mapId = riotMatch.info.mapId;
  // Dans la timeline, les joueurs sont désignés par un numéro de 1 à 10 (participantId).
  const me = participants.find((p) => p.puuid === puuid)?.participantId;
  const byId = (id?: number) => participants.find((p) => p.participantId === id);
  const nameOf = (id?: number) => {
    const p = byId(id);
    return p ? dd.getChampion(p.championId, p.championName).name : 'Une tour ou un sbire';
  };

  const events: GameEvent[] = [];
  const points: MapPoint[] = [];

  for (const frame of timeline.info.frames) {
    for (const e of frame.events) {
      if (e.type === 'CHAMPION_KILL') {
        const killer = byId(e.killerId);
        const victim = byId(e.victimId);
        const teamId = killer?.teamId ?? (victim?.teamId === 100 ? 200 : 100);
        const text = `${nameOf(e.killerId)} a tué ${nameOf(e.victimId)}`;
        const involvesPlayer = e.killerId === me || e.victimId === me || (e.assistingParticipantIds ?? []).includes(me ?? -1);
        const icon = killer ? dd.championImages(dd.getChampion(killer.championId, killer.championName).key).tile : null;
        events.push({ time: e.timestamp, type: 'kill', text, teamId, involvesPlayer, icon });

        if (e.position && MAPS[mapId]) {
          const type = e.killerId === me ? 'player-kill' : e.victimId === me ? 'player-death' : 'kill';
          points.push({ ...toMapPosition(e.position, mapId), type, teamId, label: `${formatClock(e.timestamp)} · ${text}` });
        }
      } else if (e.type === 'ELITE_MONSTER_KILL') {
        const teamId = e.killerTeamId ?? byId(e.killerId)?.teamId ?? 0;
        const text = `${TEAM_NAMES[teamId] ?? 'Une équipe'} a tué ${describeMonster(e)}`;
        events.push({ time: e.timestamp, type: 'objective', text, teamId, involvesPlayer: e.killerId === me, icon: null });

        if (e.position && MAPS[mapId]) {
          points.push({ ...toMapPosition(e.position, mapId), type: 'objective', teamId, label: `${formatClock(e.timestamp)} · ${text}` });
        }
      } else if (e.type === 'BUILDING_KILL') {
        // e.teamId = équipe qui PERD le bâtiment : c'est donc l'autre équipe qui le détruit.
        const teamId = e.teamId === 100 ? 200 : 100;
        const building = e.buildingType === 'INHIBITOR_BUILDING' ? 'un inhibiteur' : 'une tour';
        const text = `${TEAM_NAMES[teamId]} a détruit ${building}`;
        events.push({ time: e.timestamp, type: 'building', text, teamId, involvesPlayer: e.killerId === me, icon: null });
      }
    }
  }

  return { events, points };
}

function describeMonster(e: RiotEvent): string {
  if (e.monsterSubType === 'ELDER_DRAGON') return 'le Dragon ancestral';
  return MONSTERS[e.monsterType ?? ''] ?? 'un monstre épique';
}

/** Tout le détail d'une partie. `timeline` vaut null pour les vieilles parties. */
export function toMatchDetail(
  riotMatch: RiotMatch,
  timeline: RiotTimeline | null,
  puuid: string,
  dd: DataDragonService,
): MatchDetail {
  const mapId = riotMatch.info.mapId;
  const { events, points } = timeline ? toEvents(riotMatch, timeline, puuid, dd) : { events: [], points: [] };

  return {
    // « 16.24.734.1234 » → « 16.24 »
    gameVersion: riotMatch.info.gameVersion.split('.').slice(0, 2).join('.'),
    mapName: MAPS[mapId]?.name ?? 'Autre carte',
    teams: toTeams(riotMatch, puuid, dd),
    events,
    mapImage: MAPS[mapId] && timeline ? dd.mapUrl(mapId) : null,
    mapPoints: points,
    hasTimeline: timeline !== null,
  };
}
