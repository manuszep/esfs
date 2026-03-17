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
import { IEsfsPhoneMeta } from './phone.model';
import { esfsPhoneCountries } from '../_common/countries';
import { IEsfsFieldMeta } from '../_common/types';
import { IEsfsDropdownMeta } from '../dropdown/dropdown.model';
import { EsfsDropdownComponent } from '../dropdown/dropdown.component';
import { EsfsTextComponent } from '../text/text.component';

/** Internal phone value format: "countryCode/localNumber" e.g. "+32/123456789" */
export type IEsfsPhoneValue = string | null;

interface PhoneSubModel {
  countryCode: string | null;
  localNumber: string | null;
}

@Component({
  selector: 'esfs-phone',
  templateUrl: './phone.component.html',
  styleUrl: './phone.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent, EsfsDropdownComponent, EsfsTextComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsPhoneComponent extends EsfsFieldBaseDirective<IEsfsPhoneValue> {
  readonly value = model<IEsfsPhoneValue>(null);

  readonly fieldState = computed(() => this.field()());
  readonly phoneMeta = computed(() => this.meta() as IEsfsPhoneMeta);

  /** Sub-field translation key prefix: e.g. 'USER.PHONE' */
  readonly subKeyPrefix = computed(() => {
    const prefix = this.keyPrefix();
    const name = this.name().toUpperCase();
    return prefix ? `${prefix}.${name}` : name;
  });

  /** Internal sub-form model */
  readonly subModel = signal<PhoneSubModel>({
    countryCode: '+32',
    localNumber: null,
  });

  /** FieldTree for sub-fields */
  readonly subFields = form(this.subModel, (s) => {
    disabled(s.countryCode, () => this.fieldState().disabled());
    disabled(s.localNumber, () => this.fieldState().disabled());
  });

  /** Country code dropdown meta */
  readonly countryCodeMeta = computed<IEsfsDropdownMeta<string>>(() => ({
    fieldType: 'dropdown',
    label: false,
    placeholder: false,
    options: esfsPhoneCountries.map((c) => ({
      label: `COUNTRY.${c.code}`,
      value: c.number,
    })),
  }));

  /** Local number meta */
  readonly localNumberMeta = computed<IEsfsFieldMeta>(() => ({
    fieldType: 'text',
    label: false,
    placeholder: this.resolvedPlaceholder(),
  }));

  constructor() {
    super();
    this._initValueSync();

    // Sync outer value → sub-fields (one-way: for init & external changes)
    effect(() => {
      const v = this.value();
      untracked(() => {
        const [code, num] = v ? v.split('/') : ['+32', ''];
        this.subModel.set({
          countryCode: code || '+32',
          localNumber: num || null,
        });
      });
    });
  }

  handleSubFieldChange(): void {
    const countryCode = this.subFields.countryCode().value() as string | null;
    const localNumber = this.subFields.localNumber().value() as string | null;
    const composed = localNumber ? `${countryCode ?? ''}/${localNumber}` : null;
    this.value.set(composed);
    this.esfsChange.emit(composed);
  }

  handleBlur(): void {
    this.esfsBlur.emit();
  }
}
