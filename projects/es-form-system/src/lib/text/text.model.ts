import { IEsfsFieldMeta } from '../_common/types';

export type IEsfsTextInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url';

/**
 * Per-field metadata for text inputs.
 * Passed via the `meta` input on `<esfs-text>`.
 */
export interface IEsfsTextMeta extends IEsfsFieldMeta {
  /** HTML input type. Defaults to 'text'. */
  type?: IEsfsTextInputType;

  /** Show a clear (×) button when the field has a value. */
  clearable?: boolean;

  /** Enable browser autocomplete. */
  autocomplete?: boolean;
}
