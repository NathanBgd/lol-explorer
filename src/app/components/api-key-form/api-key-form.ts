import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ConfigService } from '../../services/config.service';
import { RiotApiService } from '../../services/riot-api.service';
import { getErrorMessage } from '../../utils/error-message';

/** Format d'une clé Riot : RGAPI-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx */
const KEY_PATTERN = /^\s*RGAPI-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\s*$/i;

/**
 * Écran de la clé d'API : affiché au premier lancement (sans clé) ou avec le bouton « Clé API ».
 * La clé est testée auprès de Riot avant d'être enregistrée dans le navigateur.
 */
@Component({
  selector: 'app-api-key-form',
  imports: [ReactiveFormsModule],
  templateUrl: './api-key-form.html',
  styleUrl: './api-key-form.css',
})
export class ApiKeyForm {
  private riotApi = inject(RiotApiService);
  private formBuilder = inject(FormBuilder);
  config = inject(ConfigService);

  /** true quand une clé existe déjà : on peut annuler. */
  canCancel = input(false);
  done = output<void>();

  form = this.formBuilder.nonNullable.group({
    apiKey: ['', [Validators.required, Validators.pattern(KEY_PATTERN)]],
  });
  verifying = signal(false);

  /** Accès court au champ, pour afficher ses erreurs dans le template (comme dans le cours). */
  get apiKey() {
    return this.form.get('apiKey');
  }

  errorMessage = signal('');

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const key = this.form.getRawValue().apiKey.trim();
    this.verifying.set(true);
    this.errorMessage.set('');

    this.riotApi.verifyKey(key).subscribe({
      next: () => {
        this.verifying.set(false);
        this.config.saveBrowserKey(key);
        this.form.reset();
        this.done.emit();
      },
      error: (error) => {
        this.verifying.set(false);
        this.errorMessage.set(getErrorMessage(error));
      },
    });
  }

  forgetKey(): void {
    this.config.clearBrowserKey();
    if (this.config.apiKey()) this.done.emit(); // il reste la clé de config.json
  }
}
