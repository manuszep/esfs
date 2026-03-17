import { IEsfsFieldMeta } from '../_common/types';
import { IEsfsDropdownOption } from '../dropdown/dropdown.model';

export interface IEsfsAddressValue {
  street: string | null;
  number: string | null;
  city: string | null;
  zip: number | null;
  country: string | null;
}

/**
 * Per-field metadata for the composite address field.
 * Passed via the `meta` input on `<esfs-address>`.
 */
export interface IEsfsAddressMeta extends IEsfsFieldMeta {
  /** Override the list of country options. Defaults to all countries. */
  countryOptions?: IEsfsDropdownOption<string>[];
}
