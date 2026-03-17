
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { disabled } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsDropdownMeta,
  esfsRequired,
} from 'es-form-system';

interface IDropdownTargetModel {
  dropdownField: number | null;
}

interface IDropdownConfigModel {
  label: string;
  placeholder: string;
  disabled: boolean;
  required: boolean;
  textBeforeEnabled: boolean;
  textBeforeValue: string;
  textAfterEnabled: boolean;
  textAfterValue: string;
}

@Component({
  selector: 'app-dropdown-page',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.scss',
})
export class DropdownPageComponent {
  readonly configModel = signal<IDropdownConfigModel>({
    label: 'Dropdown Field Label',
    placeholder: 'Select an option',
    disabled: false,
    required: false,
    textBeforeEnabled: false,
    textBeforeValue: '',
    textAfterEnabled: false,
    textAfterValue: '',
  });

  readonly configForm = createEsfsForm(this.configModel, {
    fields: {
      label: { fieldType: 'text', label: 'Label' },
      placeholder: { fieldType: 'text', label: 'Placeholder' },
      disabled: { fieldType: 'checkbox', label: 'Disabled' },
      required: { fieldType: 'checkbox', label: 'Required' },
      
      textBeforeEnabled: { fieldType: 'checkbox', label: 'Enable Text Before' },
      textBeforeValue: { fieldType: 'text', label: 'Text Before Value' },
      
      textAfterEnabled: { fieldType: 'checkbox', label: 'Enable Text After' },
      textAfterValue: { fieldType: 'text', label: 'Text After Value' },
    },
  });

  readonly configKeys = Object.keys(this.configForm.meta) as (keyof IDropdownConfigModel)[];

  readonly targetModel = signal<IDropdownTargetModel>({ dropdownField: null });
  readonly targetForm = createEsfsForm(
    this.targetModel,
    {
      fields: {
        dropdownField: {
          fieldType: 'dropdown',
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
        esfsRequired(s.dropdownField);
      }
      disabled(s.dropdownField, () => this.configModel().disabled);
    }
  );

  readonly targetFieldMeta = computed<IEsfsDropdownMeta>(() => {
    const config = this.configModel();
    return {
      fieldType: 'dropdown',
      label: config.label || undefined,
      placeholder: config.placeholder || undefined,
      required: config.required,
      textBefore: config.textBeforeEnabled ? (config.textBeforeValue || true) : false,
      textAfter: config.textAfterEnabled ? (config.textAfterValue || true) : false,
      options: [
       { label: 'Option 1', value: '1' },
       { label: 'Option 2', value: '2' },
       { label: 'Option 3', value: '3' },
      ],
      searchable: true,
      clearable: true,
      disabled: config.disabled,
    };
  });
}
