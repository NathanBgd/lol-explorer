import { Match } from '../models/match.model';
import { SearchFilters } from '../models/search.model';
import { filterMatches, listPlayedChampions, normalizeName, parseChampionList, toggleChampion } from './match-filters';

/** Crée une partie de test : on ne précise que ce qui compte pour le test. */
function fakeMatch(values: Partial<Match>): Match {
  return {
    matchId: 'EUW1_1',
    platform: 'euw1',
    puuid: 'puuid',
    playerName: 'LeakMyTentacles#FNC',
    championName: "Vel'Koz",
    images: { tile: '', loading: '', splash: '' },
    win: true,
    remake: false,
    queueName: 'Classée Solo/Duo',
    playedAt: 0,
    durationSec: 1800,
    kills: 5,
    deaths: 2,
    assists: 10,
    kda: 7.5,
    cs: 180,
    gold: 11000,
    damage: 25000,
    role: 'MIDDLE',
    items: [],
    ...values,
  };
}

const noFilter: SearchFilters = {
  queue: 'all',
  minDate: '',
  maxDate: '',
  sort: 'date-desc',
  hideRemakes: true,
  champions: '',
  role: 'all',
  result: 'all',
  imageStyle: 'splash',
};

describe('normalizeName', () => {
  it('ignore accents, espaces, apostrophes et majuscules', () => {
    expect(normalizeName("Vel'Koz")).toBe('velkoz');
    expect(normalizeName('Nunu et Willump')).toBe('nunuetwillump');
    expect(normalizeName('Kaï’Sa')).toBe('kaisa');
  });

  it('découpe une liste séparée par des virgules', () => {
    expect(parseChampionList("Vel'Koz, ahri,, ")).toEqual(['velkoz', 'ahri']);
  });
});

describe('filterMatches', () => {
  const velkozWin = fakeMatch({ matchId: '1', playedAt: 3, kda: 2 });
  const ahriLoss = fakeMatch({ matchId: '2', playedAt: 2, kda: 9, win: false, championName: 'Ahri', role: 'BOTTOM' });
  const remake = fakeMatch({ matchId: '3', playedAt: 1, remake: true });
  const matches = [remake, ahriLoss, velkozWin];

  const ids = (list: Match[]) => list.map((m) => m.matchId);

  it('masque les remakes et trie par date (récentes d’abord)', () => {
    expect(ids(filterMatches(matches, noFilter))).toEqual(['1', '2']);
  });

  it('garde les remakes si le filtre est décoché', () => {
    expect(filterMatches(matches, { ...noFilter, hideRemakes: false }).length).toBe(3);
  });

  it('filtre par champion avec le début du nom', () => {
    expect(ids(filterMatches(matches, { ...noFilter, champions: "vel'k" }))).toEqual(['1']);
  });

  it('filtre par rôle et par résultat', () => {
    expect(ids(filterMatches(matches, { ...noFilter, role: 'BOTTOM' }))).toEqual(['2']);
    expect(ids(filterMatches(matches, { ...noFilter, result: 'loss' }))).toEqual(['2']);
  });

  it('trie par KDA sans modifier la liste de départ', () => {
    expect(ids(filterMatches(matches, { ...noFilter, sort: 'kda-desc' }))).toEqual(['2', '1']);
    expect(ids(matches)).toEqual(['3', '2', '1']);
  });
});

describe('filtre par champion (puces)', () => {
  it('liste les champions joués, les plus joués d’abord', () => {
    const matches = [
      fakeMatch({ championName: 'Ahri' }),
      fakeMatch({ championName: "Vel'Koz" }),
      fakeMatch({ championName: "Vel'Koz" }),
    ];
    expect(listPlayedChampions(matches).map((c) => `${c.name} ${c.games}`)).toEqual(["Vel'Koz 2", 'Ahri 1']);
  });

  it('ajoute puis retire un champion du texte du filtre', () => {
    expect(toggleChampion('', "Vel'Koz")).toBe("Vel'Koz");
    expect(toggleChampion("Vel'Koz", 'Ahri')).toBe("Vel'Koz, Ahri");
    expect(toggleChampion("Vel'Koz, Ahri", "Vel'Koz")).toBe('Ahri');
    expect(toggleChampion('velkoz', "Vel'Koz")).toBe(''); // même champion écrit autrement
  });
});
