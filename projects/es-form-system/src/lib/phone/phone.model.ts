import { IEsfsFieldMeta } from '../_common/types';

/**
 * Per-field metadata for phone number inputs.
 * Passed via the `meta` input on `<esfs-phone>`.
 */
export interface IEsfsPhoneMeta extends IEsfsFieldMeta {
  /** Show a clear (×) button when the field has a value. */
  clearable?: boolean;
}
