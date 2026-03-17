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
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { EsfsFieldBaseDirective } from '../_common/esfs-field-base.directive';
import { EsfsLayoutComponent } from '../_layout/layout.component';
import { IEsfsDropdownMeta, IEsfsDropdownOption, normaliseDropdownOptions } from './dropdown.model';

@Component({
  selector: 'esfs-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.scss',
  imports: [TranslateModule, EsfsLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EsfsDropdownComponent<TValue = string | null> extends EsfsFieldBaseDirective<TValue | null> implements OnInit {
  readonly value = model<TValue | null>(null);

  readonly fieldState = computed(() => this.field()());
  readonly dropdownMeta = computed(() => this.meta() as IEsfsDropdownMeta<TValue>);

  readonly searchable = computed(() => this.dropdownMeta().searchable ?? false);
  readonly clearable = computed(() => this.dropdownMeta().clearable ?? false);

  readonly allOptions = signal<IEsfsDropdownOption<TValue>[]>([]);
  readonly filteredOptions = signal<IEsfsDropdownOption<TValue>[]>([]);
  readonly searchText = signal<string>('');
  readonly selectedLabel = signal<string>('');

  private readonly destroyRef = inject(DestroyRef);

  /** Whether to show the placeholder (meta.placeholder !== false). */
  override readonly showPlaceholder = signal(true);

  /**
   * Resolved placeholder string:
   * - If meta.placeholder is a string → use it directly
   * - If meta.placeholder is true/undefined → use the translation key
   * - If meta.placeholder is false → empty string
   */
  override readonly resolvedPlaceholder = computed(() => {
    const ph = this.meta().placeholder;

    if (typeof ph === 'string') return ph;

    return this.placeholderKey();
  });

  constructor(private readonly translateService: TranslateService) {
    super();
    this._initValueSync();
  }

  ngOnInit(): void {
    normaliseDropdownOptions<TValue>(this.dropdownMeta().options)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((options) => {
        this.allOptions.set(options);
        this.filteredOptions.set(options);
        this._syncSelectedLabel(options);
      });
  }

  private _syncSelectedLabel(options: IEsfsDropdownOption<TValue>[]): void {
    const currentValue = this.value();
    if (currentValue === null || currentValue === undefined) {
      this.selectedLabel.set('');
      return;
    }
    const comparator = this.dropdownMeta().compareOptionsToValue
      ?? ((opt: IEsfsDropdownOption<TValue>, val: TValue | null) => JSON.stringify(opt.value) === JSON.stringify(val));
    const match = options.find((opt) => comparator(opt, currentValue));
    this.selectedLabel.set(match ? this.translateService.instant(match.label) : '');
  }

  handleSearch(searchValue: string): void {
    this.searchText.set(searchValue);
    const lower = searchValue.toLowerCase();
    this.filteredOptions.set(
      this.allOptions().filter((opt) =>
        this.translateService.instant(opt.label).toLowerCase().includes(lower)
      )
    );
  }

  handleSelectOption(option: IEsfsDropdownOption<TValue>): void {
    const label = this.translateService.instant(option.label);
    this.selectedLabel.set(label);
    this.searchText.set(label);
    this.value.set(option.value);
    this.esfsChange.emit(option.value);
    this.esfsBlur.emit();
  }

  handleClear(): void {
    this.value.set(null);
    this.searchText.set('');
    this.selectedLabel.set('');
    this.filteredOptions.set(this.allOptions());
    this.esfsChange.emit(null);
  }

  handleBlur(): void {
    this.esfsBlur.emit();
  }
}
