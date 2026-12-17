import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { RiotApiService } from './riot-api.service';

describe('RiotApiService', () => {
  let service: RiotApiService;
  let fakeServer: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RiotApiService);
    fakeServer = TestBed.inject(HttpTestingController);
  });

  afterEach(() => fakeServer.verify()); // aucune requête oubliée

  it('envoie la clé dans le paramètre api_key', () => {
    let ok = false;
    service.verifyKey('RGAPI-test').subscribe(() => (ok = true));

    const request = fakeServer.expectOne((r) => r.url.endsWith('/lol/status/v4/platform-data'));
    expect(request.request.params.get('api_key')).toBe('RGAPI-test');
    request.flush({});
    expect(ok).toBe(true);
  });

  it("laisse passer l'erreur HTTP pour que la page affiche le bon message", () => {
    let status = -1;
    service.verifyKey('RGAPI-expiree').subscribe({
      error: (error: HttpErrorResponse) => (status = error.status),
    });

    fakeServer
      .expectOne((r) => r.url.endsWith('/lol/status/v4/platform-data'))
      .flush({ status: { message: 'Unknown apikey' } }, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
  });
});
