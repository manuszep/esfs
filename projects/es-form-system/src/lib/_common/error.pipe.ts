import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/**
 * Formats a Signal Forms validation error key into a translated string.
 *
 * Input: a validation error type string (e.g. 'required', 'min', 'email')
 * as returned by `fieldState().errors()[0]?.type`.
 *
 * Translation key lookup order:
 *  1. `${prefix}.${errorType}` (field-scoped, e.g. 'USER.FIRSTNAME.REQUIRED')
 *  2. `${errorType}` (global fallback, e.g. 'REQUIRED')
 */
@Pipe({
  name: 'esfsFormError',
})
export class EsfsFormErrorPipe implements PipeTransform {
  constructor(private readonly translateService: TranslateService) {}

  transform(errorType: string | null | undefined, prefix?: string): string {
    if (!errorType) {
      return '';
    }

    const key = errorType.toUpperCase();
    const prefixedKey = prefix ? `${prefix}.${key}` : null;

    if (prefixedKey) {
      const prefixedTranslation = this.translateService.instant(prefixedKey);
      // instant() returns the key itself when not found — treat that as a miss
      if (prefixedTranslation !== prefixedKey) {
        return prefixedTranslation;
      }
    }

    return this.translateService.instant(key);
  }
}
