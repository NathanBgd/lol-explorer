import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { ConfigService } from './services/config.service';
import { DataDragonService } from './services/data-dragon.service';

// Dates et nombres au format français dans les pipes (date, number).
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'fr' },
    // Avant le premier affichage : lire la clé (config.json) et les données du jeu (Data Dragon).
    provideAppInitializer(() => {
      const config = inject(ConfigService);
      const dataDragon = inject(DataDragonService);
      return Promise.all([config.load(), dataDragon.load()]);
    }),
  ],
};
