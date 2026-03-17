import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  model,
  OnInit,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { EsfsFieldBaseDirective } from '../_common/esfs-field-base.directive';
import { EsfsLayoutComponent } from '../_layout/layout.component';
import { IEsfsRadioMeta, IEsfsRadioOption, normaliseRadioOptions } from './radio.model';

@Component({
  selector: 'esfs-radio',
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsRadioComponent<TValue = string> extends EsfsFieldBaseDirective<TValue | null> implements OnInit {
  readonly value = model<TValue | null>(null);

  readonly fieldState = computed(() => this.field()());
  readonly radioMeta = computed(() => this.meta() as IEsfsRadioMeta<TValue>);

  readonly buttonStyle = computed(() => this.radioMeta().buttonStyle ?? false);

  readonly options = signal<IEsfsRadioOption<TValue>[]>([]);

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    super();
    this._initValueSync();
  }

  ngOnInit(): void {
    normaliseRadioOptions(this.radioMeta().options)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((opts) => this.options.set(opts));
  }

  handleChange(optionValue: TValue): void {
    this.value.set(optionValue);
    this.esfsChange.emit(optionValue);
  }
}
