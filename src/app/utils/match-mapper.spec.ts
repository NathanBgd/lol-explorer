import { RiotLeagueEntry } from '../models/riot-api.model';
import { formatClock, kdaRatio, queueName, toRanks } from './match-mapper';

describe('match-mapper', () => {
  it('kdaRatio : (kills + assists) / morts, sans diviser par 0', () => {
    expect(kdaRatio(5, 2, 10)).toBe(7.5);
    expect(kdaRatio(4, 0, 6)).toBe(10);
  });

  it('queueName : nom en français, ou numéro si la file est inconnue', () => {
    expect(queueName(420)).toBe('Classée Solo/Duo');
    expect(queueName(99999)).toBe('File n°99999');
  });

  it('formatClock : millisecondes → mm:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(754000)).toBe('12:34');
  });

  it('toRanks : traduit le rang, sans division à partir de Maître', () => {
    const entry = { leaguePoints: 75, wins: 10, losses: 5 };
    const entries: RiotLeagueEntry[] = [
      { ...entry, queueType: 'RANKED_SOLO_5x5', tier: 'DIAMOND', rank: 'I' },
      { ...entry, queueType: 'RANKED_FLEX_SR', tier: 'MASTER', rank: 'I' },
      { ...entry, queueType: 'CHERRY', tier: 'GOLD', rank: 'II' }, // Arena : ignorée
    ];
    expect(toRanks(entries).map((r) => r.tier)).toEqual(['Diamant I', 'Maître']);
    expect(toRanks(entries)[1].emblemUrl).toContain('emblem-master.png');
  });

  it('toRanks : met la Solo/Duo en premier', () => {
    const entry = { tier: 'GOLD', rank: 'II', leaguePoints: 0, wins: 1, losses: 1 };
    const ranks = toRanks([
      { ...entry, queueType: 'RANKED_FLEX_SR' },
      { ...entry, queueType: 'RANKED_SOLO_5x5' },
    ]);
    expect(ranks.map((r) => r.queue)).toEqual(['Classée Solo/Duo', 'Classée Flex']);
  });
});
