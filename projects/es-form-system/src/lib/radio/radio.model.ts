import { Observable, of } from 'rxjs';
import { IEsfsFieldMeta } from '../_common/types';

export interface IEsfsRadioOption<TValue = string> {
  label: string;
  value: TValue;
}

/**
 * Per-field metadata for radio button groups.
 * Passed via the `meta` input on `<esfs-radio>`.
 */
export interface IEsfsRadioMeta<TValue = string> extends IEsfsFieldMeta {
  /** The list of radio options (static array or observable). */
  options?: Observable<IEsfsRadioOption<TValue>[]> | IEsfsRadioOption<TValue>[];

  /** Render options as buttons instead of classic radio inputs. */
  buttonStyle?: boolean;
}

/** Normalise options to an Observable. */
export function normaliseRadioOptions<TValue>(
  options?: Observable<IEsfsRadioOption<TValue>[]> | IEsfsRadioOption<TValue>[]
): Observable<IEsfsRadioOption<TValue>[]> {
  if (!options) return of([]);
  return Array.isArray(options) ? of(options) : options;
}
