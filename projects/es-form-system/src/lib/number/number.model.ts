import { IEsfsFieldMeta } from '../_common/types';

/**
 * Per-field metadata for number inputs.
 * Passed via the `meta` input on `<esfs-number>`.
 */
export interface IEsfsNumberMeta extends IEsfsFieldMeta {
  /** Show a clear (×) button when the field has a value. */
  clearable?: boolean;

  /** Enable browser autocomplete. */
  autocomplete?: boolean;
}
