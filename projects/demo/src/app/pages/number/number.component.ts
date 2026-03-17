
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsNumberMeta,
  esfsRequired,
  esfsMin,
  esfsMax,
} from 'es-form-system';

interface INumberTargetModel {
  numberField: number | null;
}

interface INumberConfigModel {
  label: string;
  placeholder: string;
  disabled: boolean;
  required: boolean;
  min: number | null;
  max: number | null;
  textBeforeEnabled: boolean;
  textBeforeValue: string;
  textAfterEnabled: boolean;
  textAfterValue: string;
  iconBefore: string;
  iconAfter: string;
}

@Component({
  selector: 'app-number-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './number.component.html',
  styleUrl: './number.component.scss',
})
export class NumberPageComponent {
  readonly configModel = signal<INumberConfigModel>({
    label: 'Number Field Label',
    placeholder: 'Enter number...',
    disabled: false,
    required: false,
    min: null,
    max: null,
    textBeforeEnabled: false,
    textBeforeValue: '',
    textAfterEnabled: false,
    textAfterValue: '',
    iconBefore: '',
    iconAfter: '',
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      placeholder: { fieldType: 'text', label: 'Placeholder' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required' },
      min: { fieldType: 'number', label: 'Min Value' },
      max: { fieldType: 'number', label: 'Max Value' },
      
      textBeforeEnabled: { fieldType: 'checkbox', label: 'Enable Text Before' },
      textBeforeValue: { fieldType: 'text', label: 'Text Before Value' },
      
      textAfterEnabled: { fieldType: 'checkbox', label: 'Enable Text After' },
      textAfterValue: { fieldType: 'text', label: 'Text After Value' },

      iconBefore: { 
        fieldType: 'dropdown', 
        label: 'Icon Before',
        options: [
          { label: 'None', value: '' },
          { label: 'Calculator', value: 'calculate' },
          { label: 'Attach Money', value: 'attach_money' },
        ],
      } as any,
      iconAfter: { 
        fieldType: 'dropdown', 
        label: 'Icon After',
        options: [
          { label: 'None', value: '' },
          { label: 'Percent', value: 'percent' },
        ],
      } as any,
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof INumberConfigModel)[];

  readonly targetModel = signal<INumberTargetModel>({ numberField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    { fields: { numberField: { fieldType: 'number' } } },
    (s) => {
      const config = this.configModel();
      if (config.required) {
        esfsRequired(s.numberField);
      }
      if (config.min !== null) {
        esfsMin(s.numberField, config.min);
      }
      if (config.max !== null) {
        esfsMax(s.numberField, config.max);
      }
      disabled(s.numberField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsNumberMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'number',
      label: config.label || undefined,
      placeholder: config.placeholder || undefined,
      required: config.required,
      textBefore: config.textBeforeEnabled ? (config.textBeforeValue || true) : false,
      textAfter: config.textAfterEnabled ? (config.textAfterValue || true) : false,
      iconBefore: config.iconBefore || false,
      iconAfter: config.iconAfter || false,
      disabled: config.disabled,
    };
  });
}
