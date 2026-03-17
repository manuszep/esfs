import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  model,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { EsfsFieldBaseDirective } from '../_common/esfs-field-base.directive';
import { EsfsLayoutComponent } from '../_layout/layout.component';
import { IEsfsNumberMeta } from './number.model';

@Component({
  selector: 'esfs-number',
  templateUrl: './number.component.html',
  styleUrl: './number.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsNumberComponent extends EsfsFieldBaseDirective<number | null> {
  readonly value = model<number | null>(null);

  @ViewChild('numberInput', { static: false })
  numberInput!: ElementRef<HTMLInputElement>;

  readonly fieldState = computed(() => this.field()());
  readonly numberMeta = computed(() => this.meta() as IEsfsNumberMeta);


  constructor() {
    super();
    this._initValueSync();
  }

  handleBeforeInput(e: InputEvent): void {
    const char = e.data;
    if (!char) return;

    if (char !== ',' && char !== '.' && isNaN(Number(char)) && char !== '-') {
      e.preventDefault();
      return; 
    }
  }

  handleInput(e: Event): void {
    const input = e.target as HTMLInputElement;
    let val = input.value;
    
    // 1. Replace commas with dots
    val = val.replace(/,/g, '.');
    
    // 2. Strip non-numeric characters (allow digits, minus, dot)
    val = val.replace(/[^0-9.\-]/g, '');

    // 3. Handle multiple dots (keep only first)
    const firstDotIndex = val.indexOf('.');
    if (firstDotIndex !== -1) {
      val = val.slice(0, firstDotIndex + 1) + val.slice(firstDotIndex + 1).replace(/\./g, '');
    }

    // 4. Handle minus (keep only at start)
    if (val.indexOf('-') > 0) {
      val = val.replace(/-/g, '');
    }

    // 5. Update DOM if changed
    if (input.value !== val) {
      const cursor = input.selectionStart;
      input.value = val;
      // restoring cursor position is tricky when length changes, but for simple stripping it effectively stays at end usually
    }

    // 6. Update model immediately
    if (val === '' || val === '-') {
      this.value.set(null);
      this.esfsChange.emit(null);
      return;
    }

    const num = parseFloat(val);

    if (isNaN(num)) {
      this.value.set(null);
      this.esfsChange.emit(null);
      return;
    }

    this.value.set(num);
    this.esfsChange.emit(num);
  }

  handleBlur(): void {
    this.esfsBlur.emit();
  }

  handleFocus(): void {
    if (this.value() === 0 && this.numberInput?.nativeElement) {
      this.numberInput.nativeElement.select();
    }
  }
}
