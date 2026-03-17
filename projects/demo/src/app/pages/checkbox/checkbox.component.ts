
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsCheckboxMeta,
  esfsRequired,
} from 'es-form-system';

interface ICheckboxTargetModel {
  checkboxField: boolean;
}

interface ICheckboxConfigModel {
  label: string;
  disabled: boolean;
  required: boolean;
  style: 'default' | 'toggle';
}

@Component({
  selector: 'app-checkbox-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
})
export class CheckboxPageComponent {
  readonly configModel = signal<ICheckboxConfigModel>({
    label: 'Checkbox Label',
    disabled: false,
    required: false,
    style: 'default',
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required (Must be checked)' },
      style: {
        fieldType: 'radio',
        label: 'Style',
        options: [
          { label: 'Default', value: 'default' },
          { label: 'Toggle', value: 'toggle' },
        ],
      } as any,
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof ICheckboxConfigModel)[];

  readonly targetModel = signal<ICheckboxTargetModel>({ checkboxField: false });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    { fields: { checkboxField: { fieldType: 'checkbox' } } },
    (s) => {
      if (this.configModel().required) {
        esfsRequired(s.checkboxField);
      }
      disabled(s.checkboxField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsCheckboxMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'checkbox',
      label: config.label || undefined,
      required: config.required,
      disabled: config.disabled,
      style: config.style === 'default' ? undefined : config.style as 'toggle',
    };
  });
}
