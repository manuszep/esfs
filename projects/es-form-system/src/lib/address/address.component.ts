import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  model,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { disabled, form } from '@angular/forms/signals';
import { TranslateModule } from '@ngx-translate/core';

import { EsfsFieldBaseDirective } from '../_common/esfs-field-base.directive';
import { EsfsLayoutComponent } from '../_layout/layout.component';
import { IEsfsAddressMeta, IEsfsAddressValue } from './address.model';
import { IEsfsFieldMeta } from '../_common/types';
import { IEsfsDropdownMeta } from '../dropdown/dropdown.model';
import { esfsPhoneCountries } from '../_common/countries';
import { EsfsTextComponent } from '../text/text.component';
import { EsfsNumberComponent } from '../number/number.component';
import { EsfsDropdownComponent } from '../dropdown/dropdown.component';

interface AddressSubModel {
  street: string | null;
  number: string | null;
  city: string | null;
  zip: number | null;
  country: string | null;
}

@Component({
  selector: 'esfs-address',
  templateUrl: './address.component.html',
  styleUrl: './address.component.scss',
  imports: [
    TranslateModule,
    EsfsLayoutComponent,
    EsfsTextComponent,
    EsfsNumberComponent,
    EsfsDropdownComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsAddressComponent extends EsfsFieldBaseDirective<IEsfsAddressValue | null> {
  readonly value = model<IEsfsAddressValue | null>(null);

  readonly fieldState = computed(() => this.field()());
  readonly addressMeta = computed(() => this.meta() as IEsfsAddressMeta);

  /** Internal sub-form model */
  readonly subModel = signal<AddressSubModel>({
    street: null,
    number: null,
    city: null,
    zip: null,
    country: null,
  });

  /** FieldTree for sub-fields */
  readonly subFields = form(this.subModel, (s) => {
    disabled(s.street, () => this.fieldState().disabled());
    disabled(s.number, () => this.fieldState().disabled());
    disabled(s.city, () => this.fieldState().disabled());
    disabled(s.zip, () => this.fieldState().disabled());
    disabled(s.country, () => this.fieldState().disabled());
  });

  /** Sub-field translation key prefix: e.g. 'USER.ADDRESS' */
  readonly subKeyPrefix = computed(() => {
    const prefix = this.keyPrefix();
    const name = this.name().toUpperCase();
    return prefix ? `${prefix}.${name}` : name;
  });

  readonly countryOptions = computed(() =>
    this.addressMeta().countryOptions ??
    esfsPhoneCountries.map((c) => ({ label: `COUNTRY.${c.code}`, value: c.code }))
  );

  /** Sub-field meta: no labels, placeholders from translation keys */
  readonly streetMeta = computed<IEsfsFieldMeta>(() => ({
    fieldType: 'text',
    label: false,
    placeholder: this.subKeyPrefix() + '.STREET.PH',
  }));

  readonly numberMeta = computed<IEsfsFieldMeta>(() => ({
    fieldType: 'text',
    label: false,
    placeholder: this.subKeyPrefix() + '.NUMBER.PH',
  }));

  readonly cityMeta = computed<IEsfsFieldMeta>(() => ({
    fieldType: 'text',
    label: false,
    placeholder: this.subKeyPrefix() + '.CITY.PH',
  }));

  readonly zipMeta = computed<IEsfsFieldMeta>(() => ({
    fieldType: 'number',
    label: false,
    placeholder: this.subKeyPrefix() + '.ZIP.PH',
  }));

  readonly countryMeta = computed<IEsfsDropdownMeta<string>>(() => ({
    fieldType: 'dropdown',
    label: false,
    placeholder: this.subKeyPrefix() + '.COUNTRY.PH',
    options: this.countryOptions(),
  }));

  constructor() {
    super();
    this._initValueSync();

    // Sync outer value → sub-model (one-way: for init & external changes)
    effect(() => {
      const v = this.value();
      untracked(() => {
        this.subModel.set({
          street: v?.street ?? null,
          number: v?.number ?? null,
          city: v?.city ?? null,
          zip: v?.zip ?? null,
          country: v?.country ?? null,
        });
      });
    });
  }

  handleSubFieldChange(): void {
    const composed: IEsfsAddressValue = {
      street: this.subFields.street().value() as string | null,
      number: this.subFields.number().value() as string | null,
      city: this.subFields.city().value() as string | null,
      zip: this.subFields.zip().value() as number | null,
      country: this.subFields.country().value() as string | null,
    };
    this.value.set(composed);
    this.esfsChange.emit(composed);
  }
}
