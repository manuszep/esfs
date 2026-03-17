import {
  computed,
  Directive,
  effect,
  inject,
  input,
  model,
  output,
  Signal,
  untracked,
} from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { TranslateService } from '@ngx-translate/core';
import { IEsfsFieldMeta } from './types';

/**
 * Abstract base directive for all ESFS field components.
 *
 * Provides:
 * - `field` input: the Angular Signal Forms FieldTree for this field
 * - `keyPrefix` input: translation key prefix (e.g. 'USER')
 * - `name` input: field name (e.g. 'firstName') — used to build translation keys
 * - `meta` input: per-field UI metadata (icons, label visibility, etc.)
 * - Computed translation key signals: label, placeholder, assistiveText, textBefore, textAfter
 * - `errorMessage` computed signal: first error kind → translated string
 * - Bidirectional sync: fieldState().value() ↔ value model signal
 * - `esfsChange` and `esfsBlur` outputs
 *
 * Subclasses must implement `FormValueControl<T>` or `FormCheckboxControl` from @angular/forms/signals.
 */
@Directive()
export abstract class EsfsFieldBaseDirective<TValue> {
  private readonly _translate = inject(TranslateService);

  /** The Angular Signal Forms FieldTree for this specific field. */
  readonly field = input.required<FieldTree<TValue>>();

  /** Translation key prefix from the parent form (e.g. 'USER'). */
  readonly keyPrefix = input<string>('');

  /** Field name used to build translation keys (e.g. 'firstName' → 'USER.FIRSTNAME'). */
  readonly name = input.required<string>();

  /** Per-field UI metadata: icons, label visibility, etc. */
  readonly meta = input<IEsfsFieldMeta>({});

  /** Emits when the field value changes. */
  readonly esfsChange = output<TValue | null>();

  /** Emits when the field loses focus. */
  readonly esfsBlur = output<void>();

  /** Computed base translation key: 'USER.FIRSTNAME' */
  protected readonly _translationBase: Signal<string> = computed(() => {
    const prefix = this.keyPrefix();
    const name = this.name().toUpperCase();
    return prefix && prefix !== '' ? `${prefix}.${name}` : name;
  });

  /** Translation key for the label: 'USER.FIRSTNAME.Q' */
  readonly labelKey = computed(() => `${this._translationBase()}.Q`);

  /** Translation key for the placeholder: 'USER.FIRSTNAME.PH' */
  readonly placeholderKey = computed(() => `${this._translationBase()}.PH`);

  /** Translation key for assistive text: 'USER.FIRSTNAME.AT' */
  readonly assistiveTextKey = computed(() => `${this._translationBase()}.AT`);

  /** Translation key for text before the input: 'USER.FIRSTNAME.TB' */
  readonly textBeforeKey = computed(() => `${this._translationBase()}.TB`);

  /** Translation key for text after the input: 'USER.FIRSTNAME.TA' */
  readonly textAfterKey = computed(() => `${this._translationBase()}.TA`);

  /** Whether to show the label (meta.label is not explicitly false). */
  readonly showLabel = computed(() => this.meta().label !== false);

  /**
   * Resolved label string:
   * - If meta.label is a string → use it directly (no translation)
   * - If meta.label is true/undefined → use the translation key
   * - If meta.label is false → empty string
   */
  readonly resolvedLabel = computed(() => {
    const label = this.meta().label;
    if (label === false) return '';
    if (typeof label === 'string') return label;
    // Default: use translation key (will be translated in template)
    return this.labelKey();
  });

  /** Whether to show the placeholder (meta.placeholder !== false). */
  readonly showPlaceholder = computed(() => this.meta().placeholder !== false);

  /**
   * Resolved placeholder string:
   * - If meta.placeholder is a string → use it directly
   * - If meta.placeholder is true/undefined → use the translation key
   * - If meta.placeholder is false → empty string
   */
  readonly resolvedPlaceholder = computed(() => {
    const ph = this.meta().placeholder;
    if (ph === false) return '';
    if (typeof ph === 'string') return ph;
    return this.placeholderKey();
  });

  /** Whether to show text before the input (meta.textBefore is truthy). */
  readonly showTextBefore = computed(() => !!this.meta().textBefore);

  /** Whether to show text after the input (meta.textAfter is truthy). */
  readonly showTextAfter = computed(() => !!this.meta().textAfter);

  /** Returns the text before label: either the raw string from meta, or the translation key. */
  readonly textBeforeLabel = computed(() => {
    const val = this.meta().textBefore;
    return typeof val === 'string' ? val : this.textBeforeKey();
  });

  /** Returns the text after label: either the raw string from meta, or the translation key. */
  readonly textAfterLabel = computed(() => {
    const val = this.meta().textAfter;
    return typeof val === 'string' ? val : this.textAfterKey();
  });

  /** Icon before the input (from meta). */
  readonly iconBefore = computed(() => this.meta().iconBefore ?? false);

  /** Icon after the input (from meta). */
  readonly iconAfter = computed(() => this.meta().iconAfter ?? false);

  /**
   * Whether to show validation errors (invalid AND (touched OR dirty)).
   */
  readonly showError = computed(() => {
    const state = this.field()();
    return state.invalid() && (state.touched() || state.dirty());
  });

  /**
   * Translated error message for the first active validation error.
   * Returns '' when the field is valid or strictly untouched/pristine.
   * ValidationError uses .kind (not .type) as the error identifier.
   * Lookup: `${keyPrefix}.${fieldName}.${ERROR_KIND}` → fallback `${ERROR_KIND}`
   */
  readonly errorMessage = computed(() => {
    if (!this.showError()) return '';

    const state = this.field()();
    const errors = state.errors();
    if (!errors || errors.length === 0) return '';
    
    const errorKind = errors[0].kind ?? '';
    if (!errorKind) return '';

    const key = errorKind.toUpperCase();
    const prefixedKey = `${this._translationBase()}.${key}`;
    const prefixed = this._translate.instant(prefixedKey);
    if (prefixed !== prefixedKey) return prefixed;
    return this._translate.instant(key);
  });

  /** The current field value — subclasses must expose this as a ModelSignal<TValue>. */
  abstract readonly value: ReturnType<typeof model<TValue>>;

  /**
   * Bidirectional sync between the FieldTree and the component's value model signal.
   *
   * Direction 1 (FieldTree → value): When the FieldTree value changes externally
   * (e.g. session storage restore, programmatic reset), update the component's value.
   *
   * Direction 2 (value → FieldTree): When the component's value changes (user input),
   * write it back to the FieldTree via fieldState().reset().
   *
   * Call this from the subclass constructor after `super()` to activate the sync.
   */
  protected _initValueSync(): void {
    // FieldTree → value: keep component in sync with external changes
    effect(() => {
      const incoming = this.field()().value() as TValue;

      untracked(() => {
        if (this.value() !== incoming) {
          this.value.set(incoming);
        }
      });
    });

    // value → FieldTree: write user changes back to the model
    effect(() => {
      const v = this.value();

      untracked(() => {
        const state = this.field()();

        if (state.value() !== v) {
          state.reset(v as any);
        }
      });
    });
  }
}
