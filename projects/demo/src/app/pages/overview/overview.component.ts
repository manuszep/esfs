import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  createEsfsForm,
  EsfsFieldComponent,
  IEsfsAddressValue,
  esfsMinLength,
  esfsMin,
  esfsRequired,
} from 'es-form-system';

interface IDemoModel {
  text: string | null;
  number: number | null;
  checkbox: boolean;
  checkbox2: boolean;
  dropdown: number | null;
  address: IEsfsAddressValue | null;
  date: string | null;
  phone: string | null;
  radio: number | null;
}

@Component({
  selector: 'app-overview',
  imports: [CommonModule, EsfsFieldComponent],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class OverviewComponent {
  readonly model = signal<IDemoModel>({
    text: null,
    number: null,
    checkbox: false,
    checkbox2: false,
    dropdown: 3,
    address: null,
    date: null,
    phone: null,
    radio: null,
  });

  readonly myForm = createEsfsForm(
    this.model,
    {
      keyPrefix: 'DEMO',
      persistToSessionStorage: 'DEMO',
      fields: {
        text: {
          fieldType: 'text',
          iconBefore: 'search',
          iconAfter: 'close',
          textBefore: true,
          textAfter: true,
        },
        number: { fieldType: 'number' },
        checkbox: { fieldType: 'checkbox' },
        checkbox2: { fieldType: 'checkbox', style: 'classic' } as any,
        dropdown: {
          fieldType: 'dropdown',
          options: [
            { label: 'Option 1', value: 1 },
            { label: 'Option 2', value: 2 },
            { label: 'Option 3', value: 3 },
            { label: 'Option 4', value: 4 },
            { label: 'Option 5', value: 5 },
            { label: 'abc', value: 0 },
          ],
        } as any,
        address: { fieldType: 'address' },
        date: {
          fieldType: 'date',
          min: new Date('2024-11-01'),
          textBefore: true,
        } as any,
        phone: { fieldType: 'phone' },
        radio: {
          fieldType: 'radio',
          buttonStyle: true,
          options: [
            { label: 'Option 1', value: 1 },
            { label: 'Option 2', value: 2 },
            { label: 'Option 3', value: 3 },
            { label: 'Option 4', value: 4 },
            { label: 'Option 5', value: 5 },
            { label: 'abc', value: 0 },
          ],
        } as any,
      },
    },
    (s) => {
      esfsRequired(s.text);
      esfsMinLength(s.text, 3);
      esfsMin(s.number, 4);
    }
  );

  readonly fieldKeys = Object.keys(this.myForm.meta) as (keyof IDemoModel)[];

  toggleKeyPrefix(): void {
    this.myForm.keyPrefix.update((current) => (current === 'DEMO' ? 'TEST' : 'DEMO'));
  }

  toggleTextLabel(): void {
    const textMeta = this.myForm.meta.text;
    if (textMeta) {
      // Create a new object reference to trigger OnPush change detection
      this.myForm.meta.text = { ...textMeta, label: textMeta.label === false ? undefined : false };
    }
  }

  toggleTextIcon(): void {
    const textMeta = this.myForm.meta.text;
    if (textMeta) {
      // Create a new object reference
      this.myForm.meta.text = { 
        ...textMeta, 
        iconBefore: textMeta.iconBefore === 'search' ? 'favorite' : 'search' 
      };
    }
  }
}
