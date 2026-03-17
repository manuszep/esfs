import {
  ChangeDetectionStrategy,
  Component,
  computed,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { EsfsFieldBaseDirective } from '../_common/esfs-field-base.directive';
import { EsfsLayoutComponent } from '../_layout/layout.component';
import { IEsfsTextMeta } from './text.model';

/**
 * Text input field component for ESFS Signal Forms.
 *
 * Implements FormValueControl<string | null> — the Angular FormField directive
 * keeps `value` in sync with the bound FieldTree.
 *
 * @example
 * ```html
 * <esfs-text
 *   [field]="myForm.fields.firstName"
 *   name="firstName"
 *   [keyPrefix]="myForm.keyPrefix()"
 *   [meta]="myForm.meta.firstName"
 * />
 * ```
 */
@Component({
  selector: 'esfs-text',
  templateUrl: './text.component.html',
  styleUrl: './text.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsTextComponent extends EsfsFieldBaseDirective<string | null> {
  // Required by FormValueControl<string | null>
  readonly value = model<string | null>(null);

  // Computed FieldState from the FieldTree (FieldTree<T> is callable → returns FieldState<T>)
  readonly fieldState = computed(() => this.field()());

  // Typed meta accessor
  readonly textMeta = computed(() => this.meta() as IEsfsTextMeta);

  // Derived from meta
  readonly inputType = computed(() => this.textMeta().type ?? 'text');
  readonly clearable = computed(() => this.textMeta().clearable ?? false);
  readonly autocomplete = computed(() => this.textMeta().autocomplete ?? false);

  constructor() {
    super();
    this._initValueSync();
  }

  handleChange(value: string): void {
    this.value.set(value);
    this.esfsChange.emit(value);
  }

  handleBlur(): void {
    this.esfsBlur.emit();
  }
}
