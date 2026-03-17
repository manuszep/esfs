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
import { IEsfsCheckboxMeta } from './checkbox.model';

@Component({
  selector: 'esfs-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsCheckboxComponent extends EsfsFieldBaseDirective<boolean> {
  // FormValueControl<boolean> — value mirrors checked for the base class
  readonly value = model<boolean>(false);

  readonly fieldState = computed(() => this.field()());
  readonly checkboxMeta = computed(() => this.meta() as IEsfsCheckboxMeta);
  readonly style = computed(() => this.checkboxMeta().style ?? 'toggle');


  constructor() {
    super();
    this._initValueSync();
  }

  handleChange(checked: boolean): void {
    this.value.set(checked);
    this.esfsChange.emit(checked);
  }
}
