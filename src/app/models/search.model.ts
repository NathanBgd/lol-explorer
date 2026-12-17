/** Serveurs de jeu (appelés « platform » dans la doc Riot). */
export type Platform = 'euw1' | 'eun1' | 'tr1' | 'ru' | 'na1' | 'br1' | 'la1' | 'la2' | 'kr' | 'jp1' | 'oc1' | 'vn2';

/** Les API account-v1 et match-v5 ne sont pas appelées par serveur mais par grande région. */
export type RegionalRoute = 'europe' | 'americas' | 'asia' | 'sea';

/** Équivalent de la « taille de l'image » du sujet. */
export type ImageStyle = 'tile' | 'loading' | 'splash';

/** Équivalent de la « galerie » du sujet : la file de jeu ('all' ou un numéro de file Riot). */
export type QueueFilter = 'all' | '420' | '440' | '400' | '490' | '450';

export type SortOrder = 'date-desc' | 'date-asc' | 'kda-desc' | 'damage-desc' | 'gold-desc' | 'duration-desc';
export type RoleFilter = 'all' | 'TOP' | 'JUNGLE' | 'MIDDLE' | 'BOTTOM' | 'UTILITY';
export type ResultFilter = 'all' | 'win' | 'loss';

export interface SearchFilters {
  queue: QueueFilter;
  /** Dates au format yyyy-mm-dd, ou '' */
  minDate: string;
  maxDate: string;
  sort: SortOrder;
  /** Équivalent du filtre NSFW : masquer les parties écourtées (remakes). */
  hideRemakes: boolean;
  /** Équivalent des tags : noms de champions séparés par des virgules. */
  champions: string;
  role: RoleFilter;
  result: ResultFilter;
  imageStyle: ImageStyle;
}

export interface SearchCriteria {
  /** « Pseudo#TAG » */
  riotId: string;
  platform: Platform;
  filters: SearchFilters;
}

export interface Option<T> {
  value: T;
  label: string;
}

export const PLATFORMS: Option<Platform>[] = [
  { value: 'euw1', label: 'EUW' },
  { value: 'eun1', label: 'EUNE' },
  { value: 'tr1', label: 'TR' },
  { value: 'ru', label: 'RU' },
  { value: 'na1', label: 'NA' },
  { value: 'br1', label: 'BR' },
  { value: 'la1', label: 'LAN' },
  { value: 'la2', label: 'LAS' },
  { value: 'kr', label: 'KR' },
  { value: 'jp1', label: 'JP' },
  { value: 'oc1', label: 'OCE' },
  { value: 'vn2', label: 'VN' },
];

export const QUEUES: Option<QueueFilter>[] = [
  { value: 'all', label: 'Toutes les files' },
  { value: '420', label: 'Classée Solo/Duo' },
  { value: '440', label: 'Classée Flex' },
  { value: '400', label: 'Normale (Draft)' },
  { value: '490', label: 'Partie rapide' },
  { value: '450', label: 'ARAM' },
];

export const SORT_ORDERS: Option<SortOrder>[] = [
  { value: 'date-desc', label: 'Date (récentes)' },
  { value: 'date-asc', label: 'Date (anciennes)' },
  { value: 'kda-desc', label: 'Meilleur KDA' },
  { value: 'damage-desc', label: 'Plus de dégâts' },
  { value: 'gold-desc', label: "Plus d'or" },
  { value: 'duration-desc', label: 'Plus longues' },
];

export const ROLES: Option<RoleFilter>[] = [
  { value: 'all', label: 'Tous les rôles' },
  { value: 'TOP', label: 'Top' },
  { value: 'JUNGLE', label: 'Jungle' },
  { value: 'MIDDLE', label: 'Mid' },
  { value: 'BOTTOM', label: 'ADC' },
  { value: 'UTILITY', label: 'Support' },
];

export const RESULTS: Option<ResultFilter>[] = [
  { value: 'all', label: 'Victoires et défaites' },
  { value: 'win', label: 'Victoires' },
  { value: 'loss', label: 'Défaites' },
];

export const IMAGE_STYLES: Option<ImageStyle>[] = [
  { value: 'tile', label: 'Petite (icône)' },
  { value: 'loading', label: 'Moyenne (écran de chargement)' },
  { value: 'splash', label: 'Grande (splash art)' },
];

/** Pseudo (3 à 16 caractères) + « # » + tag (3 à 5 caractères), comme dans le jeu. */
export const RIOT_ID_PATTERN = /^\s*[^#]{3,16}#[^#\s]{3,5}\s*$/;

/** « Caps#EUW » → { gameName: 'Caps', tagLine: 'EUW' }, ou null si le format est faux. */
export function parseRiotId(riotId: string): { gameName: string; tagLine: string } | null {
  if (!RIOT_ID_PATTERN.test(riotId)) return null;
  const [gameName, tagLine] = riotId.trim().split('#');
  return { gameName: gameName.trim(), tagLine: tagLine.trim() };
}

/** Grande région d'un serveur, pour les parties (match-v5). */
export function getMatchRoute(platform: Platform): RegionalRoute {
  if (['na1', 'br1', 'la1', 'la2'].includes(platform)) return 'americas';
  if (['kr', 'jp1'].includes(platform)) return 'asia';
  if (['oc1', 'vn2'].includes(platform)) return 'sea';
  return 'europe';
}

/** Grande région pour les comptes (account-v1) : la région « sea » n'existe pas, on passe par « asia ». */
export function getAccountRoute(platform: Platform): RegionalRoute {
  const route = getMatchRoute(platform);
  return route === 'sea' ? 'asia' : route;
}

/**
 * Partie de la recherche qui est envoyée à Riot : joueur, file et dates.
 * Si seuls les autres filtres changent (tri, champion, rôle...), pas besoin de rappeler l'API.
 */
export function getApiSearchKey(criteria: SearchCriteria): string {
  const { riotId, platform, filters } = criteria;
  return [riotId.trim().toLowerCase(), platform, filters.queue, filters.minDate, filters.maxDate].join('|');
}
