import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, catchError, defer, forkJoin, map, of, switchMap, tap, timeout } from 'rxjs';

import { Match, MatchDetail, Player, SearchResult } from '../models/match.model';
import { RiotAccount, RiotLeagueEntry, RiotMastery, RiotMatch, RiotSummoner, RiotTimeline } from '../models/riot-api.model';
import { Platform, SearchCriteria, getAccountRoute, getMatchRoute, parseRiotId } from '../models/search.model';
import { toMatch, toMatchDetail, toRanks } from '../utils/match-mapper';
import { ConfigService } from './config.service';
import { DataDragonService } from './data-dragon.service';
import { RequestCounterService } from './request-counter.service';

/** Parties par page : 10 parties = 10 requêtes, on reste sous la limite de 20 requêtes par seconde. */
export const MATCHES_PER_PAGE = 10;

/**
 * Seul endroit de l'application qui appelle l'API Riot (aucun composant n'utilise HttpClient).
 * Les erreurs ne sont pas transformées ici : les pages affichent un message avec getErrorMessage().
 */
@Service()
export class RiotApiService {
  private http = inject(HttpClient);
  private config = inject(ConfigService);
  private dataDragon = inject(DataDragonService);
  private requestCounter = inject(RequestCounterService);

  /** Une partie terminée ne change plus : on garde celles déjà téléchargées pour ne pas les redemander. */
  private matchCache = new Map<string, RiotMatch>();
  private playerCache = new Map<string, Player>();

  /**
   * Une page de parties d'un joueur. Étapes :
   * 1. Riot ID → compte (puuid)
   * 2. en parallèle (forkJoin) : le profil du joueur + la liste des identifiants de parties
   * 3. en parallèle : le détail de chaque partie
   */
  searchMatches(criteria: SearchCriteria, page: number): Observable<SearchResult> {
    const riotId = parseRiotId(criteria.riotId);
    const platform = criteria.platform;

    return this.getAccount(riotId?.gameName ?? '', riotId?.tagLine ?? '', platform).pipe(
      switchMap((account) =>
        forkJoin({
          player: this.getPlayer(account, platform),
          matchIds: this.getMatchIds(account.puuid, criteria, page),
        }),
      ),
      switchMap(({ player, matchIds }) => {
        if (matchIds.length === 0) {
          return of({ player, matches: [], page, hasNext: false });
        }
        return forkJoin(matchIds.map((id) => this.getMatch(id, platform))).pipe(
          map((riotMatches) => {
            const matches = riotMatches
              .map((m) => toMatch(m, player.puuid, platform, this.dataDragon))
              .filter((m): m is Match => m !== null);
            // Une page pleine laisse penser qu'il y a une suite (Riot ne donne pas le total).
            return { player, matches, page, hasNext: matchIds.length === MATCHES_PER_PAGE };
          }),
        );
      }),
    );
  }

  /**
   * Le détail d'une partie : la partie (souvent déjà en cache), sa timeline (les événements
   * et leurs positions) et le profil du joueur, en parallèle.
   */
  getMatchDetail(match: Match): Observable<{ detail: MatchDetail; player: Player }> {
    const [gameName, tagLine] = match.playerName.split('#');
    const account: RiotAccount = { puuid: match.puuid, gameName, tagLine: tagLine ?? '' };

    return forkJoin({
      riotMatch: this.getMatch(match.matchId, match.platform),
      // Les vieilles parties n'ont pas de timeline : ce n'est pas une erreur.
      timeline: this.get<RiotTimeline>(this.regionUrl(match.platform, `/lol/match/v5/matches/${match.matchId}/timeline`)).pipe(
        catchError(() => of(null)),
      ),
      player: this.getPlayer(account, match.platform),
    }).pipe(
      map(({ riotMatch, timeline, player }) => ({
        detail: toMatchDetail(riotMatch, timeline, match.puuid, this.dataDragon),
        player,
      })),
    );
  }

  /** Teste une clé avant de l'enregistrer (appel au statut des serveurs, qui ne demande rien d'autre). */
  verifyKey(apiKey: string): Observable<unknown> {
    return this.get('https://euw1.api.riotgames.com/lol/status/v4/platform-data', { api_key: apiKey });
  }

  private getAccount(gameName: string, tagLine: string, platform: Platform): Observable<RiotAccount> {
    const route = getAccountRoute(platform);
    const url = `https://${route}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    return this.get<RiotAccount>(url);
  }

  /**
   * Profil du joueur : niveau, icône, rangs et champions les plus joués (3 requêtes en parallèle).
   * Ces informations sont secondaires : si l'une échoue, on affiche le reste.
   */
  private getPlayer(account: RiotAccount, platform: Platform): Observable<Player> {
    const cached = this.playerCache.get(account.puuid);
    if (cached) return of(cached);

    const base = `https://${platform}.api.riotgames.com`;
    return forkJoin({
      summoner: this.get<RiotSummoner>(`${base}/lol/summoner/v4/summoners/by-puuid/${account.puuid}`).pipe(catchError(() => of(null))),
      leagues: this.get<RiotLeagueEntry[]>(`${base}/lol/league/v4/entries/by-puuid/${account.puuid}`).pipe(catchError(() => of([]))),
      masteries: this.get<RiotMastery[]>(`${base}/lol/champion-mastery/v4/champion-masteries/by-puuid/${account.puuid}/top`, {
        count: 8,
      }).pipe(catchError(() => of([]))),
    }).pipe(
      map(({ summoner, leagues, masteries }): Player => ({
        puuid: account.puuid,
        gameName: account.gameName,
        tagLine: account.tagLine,
        platform,
        level: summoner?.summonerLevel ?? null,
        // 29 = icône par défaut de Riot
        iconUrl: this.dataDragon.profileIconUrl(summoner?.profileIconId ?? 29),
        ranks: toRanks(leagues),
        topChampions: masteries.map((m) => {
          const champion = this.dataDragon.getChampion(m.championId, '');
          return {
            name: champion.name,
            imageUrl: this.dataDragon.championImages(champion.key).tile,
            level: m.championLevel,
            points: m.championPoints,
          };
        }),
      })),
      tap((player) => this.playerCache.set(player.puuid, player)),
    );
  }

  /** Identifiants des parties d'une page. L'API sait filtrer par file et par dates (en secondes). */
  private getMatchIds(puuid: string, criteria: SearchCriteria, page: number): Observable<string[]> {
    const { queue, minDate, maxDate } = criteria.filters;
    const params: Record<string, string | number> = {
      start: (page - 1) * MATCHES_PER_PAGE,
      count: MATCHES_PER_PAGE,
    };
    if (queue !== 'all') params['queue'] = queue;
    if (minDate) params['startTime'] = toUnixSeconds(`${minDate}T00:00:00`);
    if (maxDate) params['endTime'] = toUnixSeconds(`${maxDate}T23:59:59`);

    return this.get<string[]>(this.regionUrl(criteria.platform, `/lol/match/v5/matches/by-puuid/${puuid}/ids`), params);
  }

  private getMatch(matchId: string, platform: Platform): Observable<RiotMatch> {
    const cached = this.matchCache.get(matchId);
    if (cached) return of(cached);

    return this.get<RiotMatch>(this.regionUrl(platform, `/lol/match/v5/matches/${matchId}`)).pipe(
      tap((riotMatch) => this.matchCache.set(matchId, riotMatch)),
    );
  }

  /** URL sur la grande région du serveur (europe, americas...), utilisée par l'API des parties. */
  private regionUrl(platform: Platform, path: string): string {
    return `https://${getMatchRoute(platform)}.api.riotgames.com${path}`;
  }

  /**
   * Requête GET vers Riot. La clé est envoyée en paramètre `api_key` :
   * Riot refuse l'en-tête X-Riot-Token quand l'appel vient d'un navigateur (CORS).
   */
  private get<T>(url: string, params: Record<string, string | number> = {}): Observable<T> {
    // defer : la requête n'est comptée qu'au moment où elle part vraiment (au subscribe).
    return defer(() => {
      this.requestCounter.record(url);
      return this.http
        .get<T>(url, { params: { api_key: this.config.apiKey(), ...params } })
        .pipe(timeout(15000)); // au-delà de 15 s, on affiche un message plutôt que d'attendre
    });
  }
}

/** « 2026-05-01T00:00:00 » (heure locale) → secondes depuis 1970, le format attendu par Riot. */
function toUnixSeconds(dateTime: string): number {
  return Math.floor(new Date(dateTime).getTime() / 1000);
}
