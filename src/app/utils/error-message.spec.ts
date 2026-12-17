import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

import { getErrorMessage } from './error-message';

const httpError = (status: number) => new HttpErrorResponse({ status });

describe('getErrorMessage', () => {
  it('clé invalide ou expirée (401 et 403)', () => {
    expect(getErrorMessage(httpError(401))).toContain('invalide ou a expiré');
    expect(getErrorMessage(httpError(403))).toContain('invalide ou a expiré');
  });

  it('joueur introuvable (404)', () => {
    expect(getErrorMessage(httpError(404))).toContain('Joueur introuvable');
  });

  it('trop de requêtes (429)', () => {
    expect(getErrorMessage(httpError(429))).toContain('Patientez');
  });

  it('pas de réseau (status 0) et délai dépassé', () => {
    expect(getErrorMessage(httpError(0))).toContain('connexion Internet');
    expect(getErrorMessage(new TimeoutError())).toContain('trop de temps');
  });

  it('serveurs Riot en panne (5xx)', () => {
    expect(getErrorMessage(httpError(503))).toContain('503');
  });
});
