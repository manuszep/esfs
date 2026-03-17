import { effect, isSignal, signal, WritableSignal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { SchemaFn } from '@angular/forms/signals';

import { IEsfsForm, IEsfsFormConfig, IEsfsFieldMeta } from './types';

/**
 * Creates an ESFS form wrapper around an Angular Signal Forms FieldTree.
 *
 * @param model   - A writable signal holding the form data model.
 * @param config  - Form-level configuration: keyPrefix, session storage, field metadata.
 * @param schema  - Optional schema function for validation rules (passed to Angular's form()).
 * @returns       An IEsfsForm wrapper with .fields, .model, .keyPrefix, and .meta.
 *
 * @example
 * ```ts
 * const model = signal({ firstName: '', email: '' });
 *
 * const myForm = createEsfsForm(
 *   model,
 *   {
 *     keyPrefix: signal('USER'),
 *     persistToSessionStorage: 'my-form-key',
 *     fields: {
 *       firstName: { fieldType: 'text' },
 *       email:     { fieldType: 'text' },
 *     },
 *   },
 *   (s) => {
 *     required(s.firstName);
 *     email(s.email);
 *   }
 * );
 * ```
 *
 * Template usage:
 * ```html
 * <input [formField]="myForm.fields.firstName" />
 * <esfs-field [field]="myForm.fields.email" [meta]="myForm.meta.email" [keyPrefix]="myForm.keyPrefix" />
 * ```
 */
export function createEsfsForm<TModel extends Record<string, any>>(
  model: WritableSignal<TModel>,
  config: IEsfsFormConfig<TModel> = {},
  schema?: SchemaFn<TModel>
): IEsfsForm<TModel> {
  // ------------------------------------------------------------------
  // 1. Normalise keyPrefix — accept either a string or a writable signal
  // ------------------------------------------------------------------
  const keyPrefix: WritableSignal<string> = isSignal(config.keyPrefix)
    ? (config.keyPrefix as WritableSignal<string>)
    : signal(config.keyPrefix ?? '');

  // ------------------------------------------------------------------
  // 2. Build the Angular Signal Forms FieldTree
  // ------------------------------------------------------------------
  const fields = schema ? form(model, schema) : form(model);

  // ------------------------------------------------------------------
  // 3. Collect per-field metadata
  // ------------------------------------------------------------------
  const meta: Partial<Record<keyof TModel, IEsfsFieldMeta>> = config.fields ?? {};

  // ------------------------------------------------------------------
  // 4. Session storage — auto-persist if a key is provided
  // ------------------------------------------------------------------
  if (config.persistToSessionStorage) {
    const storageKey = config.persistToSessionStorage;

    // Restore saved data on init
    const saved = sessionStorage.getItem(storageKey);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Partial<TModel>;

        model.update((current) => ({ ...current, ...parsed }));
      } catch {
        // Ignore malformed storage data
      }
    }

    // Persist on every model change
    effect(() => {
      const value = model();

      sessionStorage.setItem(storageKey, JSON.stringify(value));
    });
  }

  // ------------------------------------------------------------------
  // 5. Return the wrapper
  // ------------------------------------------------------------------
  return { fields, model, keyPrefix, meta };
}
