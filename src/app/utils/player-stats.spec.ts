import { Match } from '../models/match.model';
import { computePlayerStats } from './player-stats';

function fakeMatch(values: Partial<Match>): Match {
  return {
    matchId: 'EUW1_1',
    platform: 'euw1',
    puuid: 'puuid',
    playerName: 'LeakMyTentacles#FNC',
    championName: "Vel'Koz",
    images: { tile: 'velkoz.png', loading: '', splash: '' },
    win: true,
    remake: false,
    queueName: 'Classée Solo/Duo',
    playedAt: 0,
    durationSec: 1800,
    kills: 0,
    deaths: 0,
    assists: 0,
    kda: 0,
    cs: 0,
    gold: 0,
    damage: 0,
    role: 'MIDDLE',
    items: [],
    ...values,
  };
}

describe('computePlayerStats', () => {
  it('renvoie null sans partie (ou avec seulement des remakes)', () => {
    expect(computePlayerStats([])).toBeNull();
    expect(computePlayerStats([fakeMatch({ remake: true })])).toBeNull();
  });

  it('calcule victoires, moyennes, KDA global et CS par minute', () => {
    const stats = computePlayerStats([
      fakeMatch({ matchId: '1', win: true, kills: 10, deaths: 2, assists: 6, kda: 8, cs: 300, damage: 30000 }),
      fakeMatch({ matchId: '2', win: false, kills: 2, deaths: 6, assists: 2, kda: 0.67, cs: 240, damage: 10000 }),
      fakeMatch({ matchId: '3', remake: true, kills: 50 }), // ignorée
    ]);

    expect(stats?.games).toBe(2);
    expect(stats?.winRate).toBe(50);
    expect(stats?.kills).toBe(6);
    expect(stats?.kda).toBe(2.5); // (12 + 8) / 8
    expect(stats?.csPerMinute).toBe(9); // 540 CS en 60 minutes
    expect(stats?.damage).toBe(20000);
    expect(stats?.bestMatch.matchId).toBe('1');
  });

  it('regroupe par champion, les plus joués en premier', () => {
    const stats = computePlayerStats([
      fakeMatch({ championName: 'Ahri' }),
      fakeMatch({ championName: "Vel'Koz", win: false }),
      fakeMatch({ championName: "Vel'Koz" }),
    ]);
    expect(stats?.champions.map((c) => `${c.name} ${c.wins}/${c.games}`)).toEqual(["Vel'Koz 1/2", 'Ahri 1/1']);
  });
});
