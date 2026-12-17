import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

/**
 * Transforme une erreur HTTP en message lisible pour l'utilisateur.
 * L'API Riot utilise les codes HTTP classiques (401/403 clé refusée, 404 introuvable, 429 trop de requêtes...).
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof TimeoutError) {
    return 'Les serveurs de Riot mettent trop de temps à répondre. Réessayez.';
  }
  if (!(error instanceof HttpErrorResponse)) {
    return 'Une erreur inattendue est survenue. Réessayez.';
  }

  switch (error.status) {
    case 0:
      return 'Impossible de joindre les serveurs de Riot. Vérifiez votre connexion Internet puis réessayez.';
    case 401:
    case 403:
      return (
        "La clé d'API Riot est invalide ou a expiré (une clé de développement ne dure que 24 h). " +
        'Générez-en une nouvelle sur developer.riotgames.com, puis changez-la avec le bouton « Clé API ».'
      );
    case 404:
      return 'Joueur introuvable : vérifiez le pseudo, le tag (après le #) et la région.';
    case 429:
      return 'Trop de requêtes envoyées à Riot (100 toutes les 2 minutes avec une clé de développement). Patientez une minute puis réessayez.';
    default:
      if (error.status >= 500) {
        return `Les serveurs de Riot rencontrent un problème (erreur ${error.status}). Réessayez plus tard.`;
      }
      return `La requête a échoué (erreur ${error.status}).`;
  }
}
