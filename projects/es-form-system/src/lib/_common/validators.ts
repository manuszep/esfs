import { AbstractControl, ValidationErrors, Validators } from '@angular/forms';
import {
  applyWhenValue,
  email as sfEmail,
  max as sfMax,
  maxLength as sfMaxLength,
  min as sfMin,
  minLength as sfMinLength,
  pattern as sfPattern,
  required as sfRequired,
  SchemaPath,
} from '@angular/forms/signals';
import { esfsDateConvertHtmlToJs, esfsDateIsValid } from './tools';

// ---------------------------------------------------------------------------
// Null-safe Signal Forms validator wrappers
//
// Angular's built-in minLength / maxLength require ValueWithLengthOrSize which
// excludes null. These wrappers use applyWhenValue to narrow null away first,
// so you can write:
//
//   esfsMinLength(s.firstName, 3)   ← no cast needed
//
// instead of:
//
//   minLength(s.firstName as any, 3)
// ---------------------------------------------------------------------------

/** Null-safe wrapper for Signal Forms `required`. */
export function esfsRequired<TValue>(
  path: SchemaPath<TValue | null>
): void {
  sfRequired(path as SchemaPath<TValue | null>);
}

/** Null-safe wrapper for Signal Forms `minLength`. Skips validation when value is null. */
export function esfsMinLength(
  path: SchemaPath<string | null>,
  length: number
): void {
  applyWhenValue(
    path,
    (v): v is string => v !== null,
    (s) => sfMinLength(s, length)
  );
}

/** Null-safe wrapper for Signal Forms `maxLength`. Skips validation when value is null. */
export function esfsMaxLength(
  path: SchemaPath<string | null>,
  length: number
): void {
  applyWhenValue(
    path,
    (v): v is string => v !== null,
    (s) => sfMaxLength(s, length)
  );
}

/** Null-safe wrapper for Signal Forms `min`. Skips validation when value is null. */
export function esfsMin(
  path: SchemaPath<number | null>,
  minValue: number
): void {
  applyWhenValue(
    path,
    (v): v is number => v !== null,
    (s) => sfMin(s, minValue)
  );
}

/** Null-safe wrapper for Signal Forms `max`. Skips validation when value is null. */
export function esfsMax(
  path: SchemaPath<number | null>,
  maxValue: number
): void {
  applyWhenValue(
    path,
    (v): v is number => v !== null,
    (s) => sfMax(s, maxValue)
  );
}

/** Null-safe wrapper for Signal Forms `email`. Skips validation when value is null. */
export function esfsEmail(path: SchemaPath<string | null>): void {
  applyWhenValue(
    path,
    (v): v is string => v !== null,
    (s) => sfEmail(s)
  );
}

/** Null-safe wrapper for Signal Forms `pattern`. Skips validation when value is null. */
export function esfsPattern(
  path: SchemaPath<string | null>,
  patternValue: RegExp
): void {
  applyWhenValue(
    path,
    (v): v is string => v !== null,
    (s) => sfPattern(s, patternValue)
  );
}

interface IEsfsValidationErrorData extends ValidationErrors {
  error: string;
  params: {
    value: any;
    [key: string]: any;
  };
}

export type IEsfsValidationError = IEsfsValidationErrorData | null;

const email =
  (message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.email(control);
    const error = message ?? 'email';

    return valid ? { error, params: { value: control.value } } : null;
  };

const max =
  (max: number, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.max(max)(control);
    const error = message ?? 'max';

    return valid ? { error, params: { value: control.value, max } } : null;
  };

const maxLength =
  (maxLength: number, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.maxLength(maxLength)(control);
    const error = message ?? 'maxLength';

    return valid
      ? { error, params: { value: control.value, maxLength } }
      : null;
  };

const min =
  (min: number, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.min(min)(control);
    const error = message ?? 'min';

    return valid ? { error, params: { value: control.value, min } } : null;
  };

const minLength =
  (minLength: number, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.minLength(minLength)(control);
    const error = message ?? 'minLength';

    return valid
      ? { error, params: { value: control.value, minLength } }
      : null;
  };

const pattern =
  (pattern: string | RegExp, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.pattern(pattern)(control);
    const error = message ?? 'pattern';

    return valid ? { error, params: { value: control.value, pattern } } : null;
  };

const required =
  (message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.required(control);
    const error = message ?? 'required';

    return valid ? { error, params: { value: control.value } } : null;
  };

const requiredTrue =
  (message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const valid = Validators.requiredTrue(control);
    const error = message ?? 'requiredTrue';

    return valid ? { error, params: { value: control.value } } : null;
  };

const date =
  (message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    if (!control.value) {
      return null;
    }

    const valid = esfsDateIsValid(control.value);
    const error = message ?? 'validDate';

    return !valid ? { error, params: { value: control.value } } : null;
  };

const minDate =
  (min: Date, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const date = esfsDateConvertHtmlToJs(control.value);

    if (!date) {
      return null;
    }

    const valid = date.getTime() >= min.getTime();
    const error = message ?? 'minDate';

    return !valid ? { error, params: { value: control.value } } : null;
  };

const maxDate =
  (max: Date, message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const date = esfsDateConvertHtmlToJs(control.value);

    if (!date) {
      return null;
    }

    const valid = date.getTime() <= max.getTime();
    const error = message ?? 'maxDate';

    return !valid ? { error, params: { value: control.value } } : null;
  };

const futureDate =
  (message?: string) =>
  (control: AbstractControl): IEsfsValidationError => {
    const date = esfsDateConvertHtmlToJs(control.value);

    if (!date || !control.value) {
      return null;
    }

    const valid = date.getTime() > new Date().getTime();
    const error = message ?? 'futureDate';

    return !valid ? { error, params: { value: control.value } } : null;
  };

export const esfsValidators = {
  email,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
  requiredTrue,
  date,
  minDate,
  maxDate,
  futureDate,
};
