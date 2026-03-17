import { IEsfsFieldMeta } from '../_common/types';

/**
 * Per-field metadata for date inputs.
 * Passed via the `meta` input on `<esfs-date>`.
 */
export interface IEsfsDateMeta extends IEsfsFieldMeta {
  /** Minimum allowed date (ISO string or Date). */
  min?: Date | string;

  /** Maximum allowed date (ISO string or Date). */
  max?: Date | string;
}
