import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsTextMeta,
  esfsRequired,
} from 'es-form-system';

interface ITextConfigModel {
  label: string;
  placeholder: string;
  disabled: boolean;
  required: boolean;
  textBeforeEnabled: boolean;
  textBeforeValue: string;
  textAfterEnabled: boolean;
  textAfterValue: string;
  iconBefore: string;
  iconAfter: string;
  clearable: boolean;
}

interface ITextTargetModel {
  textField: string | null;
}

@Component({
  selector: 'app-text-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './text.component.html',
  styleUrl: './text.component.scss',
})
export class TextPageComponent {
  // 1. Config Form (Controls the target field's meta)
  readonly configModel = signal<ITextConfigModel>({
    label: 'Text Field Label',
    placeholder: 'Enter text here...',
    disabled: false,
    required: false,
    textBeforeEnabled: false,
    textBeforeValue: '',
    textAfterEnabled: false,
    textAfterValue: '',
    iconBefore: '',
    iconAfter: '',
    clearable: true,
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      placeholder: { fieldType: 'text', label: 'Placeholder' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required' },
      
      textBeforeEnabled: { fieldType: 'checkbox', label: 'Enable Text Before' },
      textBeforeValue: { fieldType: 'text', label: 'Text Before Value (empty = default)' },
      
      textAfterEnabled: { fieldType: 'checkbox', label: 'Enable Text After' },
      textAfterValue: { fieldType: 'text', label: 'Text After Value (empty = default)' },

      iconBefore: { 
        fieldType: 'dropdown', 
        label: 'Icon Before', 
        options: [
          { label: 'None', value: '' },
          { label: 'Search', value: 'search' },
          { label: 'Person', value: 'person' },
          { label: 'Email', value: 'mail' },
        ],
      } as any,
      iconAfter: { 
        fieldType: 'dropdown', 
        label: 'Icon After',
        options: [
          { label: 'None', value: '' },
          { label: 'Close', value: 'close' },
          { label: 'Check', value: 'check' },
          { label: 'Info', value: 'info' },
        ],
      } as any,
      clearable: { fieldType: 'checkbox', label: 'Clearable' },
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof ITextConfigModel)[];

  // 2. Target Form (The field being tested)
  readonly targetModel = signal<ITextTargetModel>({ textField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    { fields: { textField: { fieldType: 'text' } } },
    (s) => {
      // Dynamic required validation based on config
      if (this.configModel().required) {
        esfsRequired(s.textField);
      }
      // Disable field using Angular Signal Forms API
      disabled(s.textField, () => this.configModel().disabled);
    }
  );

  // 3. Computed Meta for Target Field
  readonly targetFieldMeta = computed<IEsfsTextMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'text',
      label: config.label || undefined,
      placeholder: config.placeholder || undefined,
      textBefore: config.textBeforeEnabled ? (config.textBeforeValue || true) : false,
      textAfter: config.textAfterEnabled ? (config.textAfterValue || true) : false,
      iconBefore: config.iconBefore || false,
      iconAfter: config.iconAfter || false,
      clearable: config.clearable,
      required: config.required,
      disabled: config.disabled,
    };
  });

}

