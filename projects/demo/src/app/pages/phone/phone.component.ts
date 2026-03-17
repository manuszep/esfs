
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsPhoneMeta,
  esfsRequired,
} from 'es-form-system';

interface IPhoneTargetModel {
  phoneField: string | null;
}

interface IPhoneConfigModel {
  label: string;
  placeholder: string;
  disabled: boolean;
  required: boolean;
  country: string;
}

@Component({
  selector: 'app-phone-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './phone.component.html',
  styleUrl: './phone.component.scss',
})
export class PhonePageComponent {
  readonly configModel = signal<IPhoneConfigModel>({
    label: 'Phone Field Label',
    placeholder: 'Enter phone number...',
    disabled: false,
    required: false,
    country: 'DE',
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      placeholder: { fieldType: 'text', label: 'Placeholder' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required' },
      country: { fieldType: 'text', label: 'Country Code (e.g. DE)' }, 
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof IPhoneConfigModel)[];

  readonly targetModel = signal<IPhoneTargetModel>({ phoneField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    { fields: { phoneField: { fieldType: 'phone' } } },
    (s) => {
      if (this.configModel().required) {
        esfsRequired(s.phoneField);
      }
      disabled(s.phoneField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsPhoneMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'phone',
      label: config.label || undefined,
      placeholder: config.placeholder || undefined,
      required: config.required,
      disabled: config.disabled,
      country: config.country,
    };
  });
}
