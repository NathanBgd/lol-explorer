import { SearchCriteria, getAccountRoute, getApiSearchKey, getMatchRoute, parseRiotId } from './search.model';

describe('parseRiotId', () => {
  it('sépare le pseudo et le tag', () => {
    expect(parseRiotId('LeakMyTentacles#FNC')).toEqual({ gameName: 'LeakMyTentacles', tagLine: 'FNC' });
    expect(parseRiotId('  Hide on bush#KR1 ')).toEqual({ gameName: 'Hide on bush', tagLine: 'KR1' });
  });

  it('refuse un Riot ID mal formé', () => {
    expect(parseRiotId('Faker')).toBeNull(); // pas de tag
    expect(parseRiotId('ab#EUW')).toBeNull(); // pseudo trop court
    expect(parseRiotId('Pseudo#TROPLONG')).toBeNull(); // tag trop long
  });
});

describe('régions Riot', () => {
  it('donne la grande région de chaque serveur', () => {
    expect(getMatchRoute('euw1')).toBe('europe');
    expect(getMatchRoute('na1')).toBe('americas');
    expect(getMatchRoute('kr')).toBe('asia');
    expect(getMatchRoute('oc1')).toBe('sea');
  });

  it('utilise asia pour les comptes au lieu de sea', () => {
    expect(getAccountRoute('oc1')).toBe('asia');
    expect(getAccountRoute('euw1')).toBe('europe');
  });
});

describe('getApiSearchKey', () => {
  const criteria: SearchCriteria = {
    riotId: 'LeakMyTentacles#FNC',
    platform: 'euw1',
    filters: {
      queue: 'all',
      minDate: '',
      maxDate: '',
      sort: 'date-desc',
      hideRemakes: true,
      champions: '',
      role: 'all',
      result: 'all',
      imageStyle: 'splash',
    },
  };

  it('ne change pas pour un filtre local (donc pas de nouvelle requête)', () => {
    const other = { ...criteria, filters: { ...criteria.filters, sort: 'kda-desc' as const, champions: 'velkoz' } };
    expect(getApiSearchKey(other)).toBe(getApiSearchKey(criteria));
  });

  it('change pour la file, le joueur ou la région', () => {
    expect(getApiSearchKey({ ...criteria, filters: { ...criteria.filters, queue: '420' } })).not.toBe(getApiSearchKey(criteria));
    expect(getApiSearchKey({ ...criteria, riotId: 'G2 Caps#1323' })).not.toBe(getApiSearchKey(criteria));
    expect(getApiSearchKey({ ...criteria, platform: 'kr' })).not.toBe(getApiSearchKey(criteria));
  });
});
