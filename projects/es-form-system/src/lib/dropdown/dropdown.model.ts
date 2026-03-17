import { Observable, of } from 'rxjs';
import { IEsfsFieldMeta } from '../_common/types';

export interface IEsfsDropdownOption<TValue = string> {
  label: string;
  value: TValue;
}

/**
 * Per-field metadata for dropdown/select inputs.
 * Passed via the `meta` input on `<esfs-dropdown>`.
 */
export interface IEsfsDropdownMeta<TValue = string> extends IEsfsFieldMeta {
  /** The list of dropdown options (static array or observable). */
  options?: Observable<IEsfsDropdownOption<TValue>[]> | IEsfsDropdownOption<TValue>[];

  /** Enable search/filter within the dropdown. */
  searchable?: boolean;

  /** Show a clear (×) button. */
  clearable?: boolean;

  /** Custom comparator to match an option to the current value. */
  compareOptionsToValue?: (option: IEsfsDropdownOption<TValue>, value: TValue | null) => boolean;
}

/** Normalise options to an Observable. */
export function normaliseDropdownOptions<TValue>(
  options?: Observable<IEsfsDropdownOption<TValue>[]> | IEsfsDropdownOption<TValue>[]
): Observable<IEsfsDropdownOption<TValue>[]> {
  if (!options) return of([]);
  return Array.isArray(options) ? of(options) : options;
}
