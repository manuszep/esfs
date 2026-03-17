
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsRadioMeta,
  esfsRequired,
} from 'es-form-system';

interface IRadioTargetModel {
  radioField: number | null;
}

interface IRadioConfigModel {
  label: string;
  disabled: boolean;
  required: boolean;
  buttonStyle: boolean;
}

@Component({
  selector: 'app-radio-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.scss',
})
export class RadioPageComponent {
  readonly configModel = signal<IRadioConfigModel>({
    label: 'Radio Field Label',
    disabled: false,
    required: false,
    buttonStyle: false,
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required' },
      buttonStyle: { fieldType: 'checkbox', label: 'Button Style' },
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof IRadioConfigModel)[];

  readonly targetModel = signal<IRadioTargetModel>({ radioField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    {
      fields: {
        radioField: {
          fieldType: 'radio',
          options: [
            { label: 'Option 1', value: '1' },
            { label: 'Option 2', value: '2' },
            { label: 'Option 3', value: '3' },
          ],
        } as any,
      },
    },
    (s) => {
      if (this.configModel().required) {
        esfsRequired(s.radioField);
      }
      disabled(s.radioField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsRadioMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'radio',
      label: config.label || undefined,
      required: config.required,
      disabled: config.disabled,
      buttonStyle: config.buttonStyle,
      options: [
        { label: 'Option 1', value: '1' },
        { label: 'Option 2', value: '2' },
        { label: 'Option 3', value: '3' },
      ]
    };
  });
}
