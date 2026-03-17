
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsDateMeta,
  esfsRequired,
} from 'es-form-system';

interface IDateTargetModel {
  dateField: string | null;
}

interface IDateConfigModel {
  label: string;
  placeholder: string;
  disabled: boolean;
  required: boolean;
  minDate: string | null;
  maxDate: string | null;
  textBeforeEnabled: boolean;
  textBeforeValue: string;
  textAfterEnabled: boolean;
  textAfterValue: string;
  iconBefore: string;
  iconAfter: string;
}

@Component({
  selector: 'app-date-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './date.component.html',
  styleUrl: './date.component.scss',
})
export class DatePageComponent {
  readonly configModel = signal<IDateConfigModel>({
    label: 'Date Field Label',
    placeholder: 'YYYY-MM-DD',
    disabled: false,
    required: false,
    minDate: null,
    maxDate: null,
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
      minDate: { fieldType: 'date', label: 'Min Date' },
      maxDate: { fieldType: 'date', label: 'Max Date' },
      
      textBeforeEnabled: { fieldType: 'checkbox', label: 'Enable Text Before' },
      textBeforeValue: { fieldType: 'text', label: 'Text Before Value' },
      
      textAfterEnabled: { fieldType: 'checkbox', label: 'Enable Text After' },
      textAfterValue: { fieldType: 'text', label: 'Text After Value' },

      iconBefore: { 
        fieldType: 'dropdown', 
        label: 'Icon Before',
        options: [
          { label: 'None', value: '' },
          { label: 'Calendar', value: 'calendar_today' },
          { label: 'Event', value: 'event' },
        ],
      } as any,
      iconAfter: { 
        fieldType: 'dropdown', 
        label: 'Icon After',
        options: [
          { label: 'None', value: '' },
          { label: 'Schedule', value: 'schedule' },
        ],
      } as any,
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof IDateConfigModel)[];

  readonly targetModel = signal<IDateTargetModel>({ dateField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    { fields: { dateField: { fieldType: 'date' } } },
    (s) => {
      const config = this.configModel();
      if (config.required) {
        esfsRequired(s.dateField);
      }
      disabled(s.dateField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsDateMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'date',
      label: config.label || undefined,
      placeholder: config.placeholder || undefined,
      required: config.required,
      min: config.minDate ? new Date(config.minDate) : undefined,
      max: config.maxDate ? new Date(config.maxDate) : undefined,
      textBefore: config.textBeforeEnabled ? (config.textBeforeValue || true) : false,
      textAfter: config.textAfterEnabled ? (config.textAfterValue || true) : false,
      iconBefore: config.iconBefore || false,
      iconAfter: config.iconAfter || false,
      disabled: config.disabled,
    };
  });
}
