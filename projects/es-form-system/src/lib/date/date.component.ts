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
import { IEsfsDateMeta } from './date.model';

@Component({
  selector: 'esfs-date',
  templateUrl: './date.component.html',
  styleUrl: './date.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsDateComponent extends EsfsFieldBaseDirective<string | null> {
  readonly value = model<string | null>(null);

  readonly fieldState = computed(() => this.field()());
  readonly dateMeta = computed(() => this.meta() as IEsfsDateMeta);


  readonly minDate = computed(() => {
    const min = this.dateMeta().min;
    if (!min) return '';
    const d = min instanceof Date ? min : new Date(min);
    return d.toISOString().split('T')[0];
  });

  readonly maxDate = computed(() => {
    const max = this.dateMeta().max;
    if (!max) return '';
    const d = max instanceof Date ? max : new Date(max);
    return d.toISOString().split('T')[0];
  });

  constructor() {
    super();
    this._initValueSync();
  }

  handleChange(): void {
    this.esfsChange.emit(this.value());
  }

  handleBlur(): void {
    this.esfsBlur.emit();
  }
}
