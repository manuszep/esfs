
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsAddressMeta,
  IEsfsAddressValue,
  esfsRequired,
} from 'es-form-system';

interface IAddressTargetModel {
  addressField: IEsfsAddressValue | null;
}

interface IAddressConfigModel {
  label: string;
  disabled: boolean;
  required: boolean;
}

@Component({
  selector: 'app-address-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './address.component.html',
  styleUrl: './address.component.scss',
})
export class AddressPageComponent {
  readonly configModel = signal<IAddressConfigModel>({
    label: 'Address Field Label',
    disabled: false,
    required: false,
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required' },
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof IAddressConfigModel)[];

  readonly targetModel = signal<IAddressTargetModel>({ addressField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    { fields: { addressField: { fieldType: 'address' } } },
    (s) => {
      if (this.configModel().required) {
        esfsRequired(s.addressField);
      }
      disabled(s.addressField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsAddressMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'address',
      label: config.label || undefined,
      required: config.required,
      disabled: config.disabled,
    };
  });
}
