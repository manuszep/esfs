import { IEsfsFieldMeta } from '../_common/types';

/**
 * Per-field metadata for checkbox inputs.
 * Passed via the `meta` input on `<esfs-checkbox>`.
 */
export interface IEsfsCheckboxMeta extends IEsfsFieldMeta {
  /** Visual style of the checkbox. Defaults to 'toggle'. */
  style?: 'classic' | 'toggle';
}
