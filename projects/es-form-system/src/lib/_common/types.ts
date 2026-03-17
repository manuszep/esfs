import { WritableSignal } from '@angular/core';
import { FieldTree, SchemaFn } from '@angular/forms/signals';

// ---------------------------------------------------------------------------
// Field-level update strategy
// ---------------------------------------------------------------------------
export type IEsfsFieldUpdateStrategy = 'change' | 'blur' | 'submit';

// ---------------------------------------------------------------------------
// Field types — used by the universal <esfs-field> to pick the right component
// ---------------------------------------------------------------------------
export type IEsfsFieldType =
  | 'none'
  | 'address'
  | 'checkbox'
  | 'date'
  | 'dropdown'
  | 'number'
  | 'phone'
  | 'radio'
  | 'text';

// ---------------------------------------------------------------------------
// Per-field metadata — drives UI config without touching the model value
// ---------------------------------------------------------------------------
export interface IEsfsFieldMeta {
  /** Which component to render. Inferred automatically when using typed helpers. */
  fieldType?: IEsfsFieldType;

  /** Show/hide the label. Pass a string to override the translation key. */
  label?: string | boolean;

  /** Show/hide the placeholder. Pass a string to override the translation key. */
  placeholder?: string | boolean;

  /** Show/hide assistive text. Pass a string to override the translation key. */
  help?: string | boolean;

  /** Auto-focus this field on mount. */
  autofocus?: boolean;

  /** Tab index for keyboard navigation. */
  tabIndex?: number;

  /** Disable the field. */
  disabled?: boolean;

  /** Icon name to display before the input. */
  iconBefore?: string | false;

  /** Icon name to display after the input. */
  iconAfter?: string | false;

  /** Show text before the input (uses translation key or raw string). */
  textBefore?: string | boolean;

  /** Show text after the input (uses translation key or raw string). */
  textAfter?: string | boolean;

  /** Field is required (visual indicator only). */
  required?: boolean;
}

// ---------------------------------------------------------------------------
// Form-level config passed to createEsfsForm()
// ---------------------------------------------------------------------------
export interface IEsfsFormConfig<TModel extends Record<string, any>> {
  /**
   * Translation key prefix, e.g. 'USER'.
   * Generates keys like USER.FIRSTNAME.Q, USER.FIRSTNAME.PH, etc.
   * Writable so it can be changed at runtime.
   */
  keyPrefix?: WritableSignal<string> | string;

  /**
   * If provided, form values are automatically persisted to sessionStorage
   * under this key and restored on init.
   */
  persistToSessionStorage?: string | false;

  /**
   * Per-field metadata keyed by model field name.
   */
  fields?: Partial<Record<keyof TModel, IEsfsFieldMeta>>;
}

// ---------------------------------------------------------------------------
// The wrapper object returned by createEsfsForm()
// ---------------------------------------------------------------------------
export interface IEsfsForm<TModel extends Record<string, any>> {
  /** The Angular Signal Forms FieldTree — use with [formField] directive. */
  fields: FieldTree<TModel>;

  /** The original writable signal model. */
  model: WritableSignal<TModel>;

  /** Translation key prefix signal — writable at runtime. */
  keyPrefix: WritableSignal<string>;

  /** Per-field metadata map. */
  meta: Partial<Record<keyof TModel, IEsfsFieldMeta>>;
}
