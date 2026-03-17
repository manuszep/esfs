import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  Type,
  ViewEncapsulation,
} from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

import { IEsfsFieldMeta, IEsfsFieldType } from '../_common/types';
import { EsfsAddressComponent } from '../address/address.component';
import { EsfsCheckboxComponent } from '../checkbox/checkbox.component';
import { EsfsDateComponent } from '../date/date.component';
import { EsfsDropdownComponent } from '../dropdown/dropdown.component';
import { EsfsNumberComponent } from '../number/number.component';
import { EsfsPhoneComponent } from '../phone/phone.component';
import { EsfsRadioComponent } from '../radio/radio.component';
import { EsfsTextComponent } from '../text/text.component';

/**
 * Universal field component — dispatches to the correct field component
 * based on the `fieldType` in the provided metadata.
 *
 * @example
 * ```html
 * <esfs-field
 *   [field]="myForm.fields.firstName"
 *   name="firstName"
 *   [keyPrefix]="myForm.keyPrefix()"
 *   [meta]="myForm.meta.firstName"
 * />
 * ```
 */
@Component({
  selector: 'esfs-field',
  templateUrl: './field.component.html',
  styleUrl: './field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule],
})
export class EsfsFieldComponent<TValue = unknown> {
  /** The Angular Signal Forms FieldTree for this field. */
  readonly field = input.required<FieldTree<TValue>>();

  /** Field name used to build translation keys. */
  readonly name = input.required<string>();

  /** Translation key prefix from the parent form. */
  readonly keyPrefix = input<string>('');

  /** Per-field UI metadata including fieldType. */
  readonly meta = input<IEsfsFieldMeta>({});

  readonly esfsChange = output<TValue | null>();
  readonly esfsBlur = output<void>();

  /** The component type to render, resolved from meta.fieldType. */
  readonly fieldComponent = computed<Type<any> | null>(() => {
    return resolveFieldComponent(this.meta().fieldType);
  });

  /** Inputs forwarded to the dynamic field component. */
  readonly componentInputs = computed(() => ({
    field: this.field(),
    name: this.name(),
    keyPrefix: this.keyPrefix(),
    meta: this.meta(),
  }));
}

/**
 * Maps a fieldType string to the concrete component class.
 * Import new field components here as they are migrated.
 */
function resolveFieldComponent(fieldType?: IEsfsFieldType): Type<any> | null {
  switch (fieldType) {
    case 'text':     return EsfsTextComponent;
    case 'checkbox': return EsfsCheckboxComponent;
    case 'number':   return EsfsNumberComponent;
    case 'date':     return EsfsDateComponent;
    case 'dropdown': return EsfsDropdownComponent;
    case 'radio':    return EsfsRadioComponent;
    case 'phone':    return EsfsPhoneComponent;
    case 'address':  return EsfsAddressComponent;
    default:
      console.warn(`[esfs-field] Unknown fieldType: "${fieldType}". Did you set meta.fieldType?`);
      return null;
  }
}
