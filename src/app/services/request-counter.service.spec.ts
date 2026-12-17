import { TestBed } from '@angular/core/testing';

import { RequestCounterService } from './request-counter.service';

describe('RequestCounterService', () => {
  const europe = 'https://europe.api.riotgames.com/lol/match/v5/matches/EUW1_1';
  const euw1 = 'https://euw1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/x';

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers(); // on contrôle l'heure pour simuler le temps qui passe
  });

  afterEach(() => vi.useRealTimers());

  it('part de 100 requêtes disponibles', () => {
    const counter = TestBed.inject(RequestCounterService);
    expect(counter.remaining()).toBe(100);
    expect(counter.secondsBeforeReset()).toBe(0);
  });

  it('compte route par route : la plus utilisée compte', () => {
    const counter = TestBed.inject(RequestCounterService);
    counter.record(europe);
    counter.record(europe);
    counter.record(euw1);
    expect(counter.remaining()).toBe(98); // 2 sur europe, 1 sur euw1
    expect(counter.secondsBeforeReset()).toBe(120);
  });

  it('repart à 100 d’un coup à la fin des 2 minutes, comme chez Riot', () => {
    const counter = TestBed.inject(RequestCounterService);
    counter.record(europe); // la fenêtre commence ici
    vi.advanceTimersByTime(60_000);
    counter.record(europe); // même fenêtre
    expect(counter.remaining()).toBe(98);
    expect(counter.secondsBeforeReset()).toBe(60);

    vi.advanceTimersByTime(61_000); // 121 s après la première requête
    expect(counter.remaining()).toBe(100);

    counter.record(europe); // nouvelle fenêtre
    expect(counter.remaining()).toBe(99);
  });
});
