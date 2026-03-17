# ESFS Signal Forms — Migration Guide

> **Audience**: AI agents and developers migrating consuming applications from the old `EsfsFormGroup` / `EsfsFormControlXxx` API to the new Angular 21 Signal Forms API.

---

## 1. Removed APIs (do not use)

The following exports no longer exist and will cause compile errors:

| Removed | Replacement |
|---------|-------------|
| `EsfsFormGroup` | `createEsfsForm()` |
| `EsfsFormGroupDirective` | _(removed — no directive needed)_ |
| `EsfsFormControlText` | `IEsfsTextMeta` in `fields` config |
| `EsfsFormControlNumber` | `IEsfsNumberMeta` in `fields` config |
| `EsfsFormControlCheckbox` | `IEsfsCheckboxMeta` in `fields` config |
| `EsfsFormControlDate` | `IEsfsDateMeta` in `fields` config |
| `EsfsFormControlDropdown` | `IEsfsDropdownMeta<T>` in `fields` config |
| `EsfsFormControlRadio` | `IEsfsRadioMeta<T>` in `fields` config |
| `EsfsFormControlPhone` | `IEsfsPhoneMeta` in `fields` config |
| `EsfsFormControlAddress` | `IEsfsAddressMeta` in `fields` config |
| `EsfsFormArray` | _(not replaced — use Signal Forms arrays)_ |

Remove all imports of the above. Remove `ReactiveFormsModule` and `FormsModule` from component `imports` arrays unless used for non-ESFS forms.

---

## 2. Form Creation

### Old
```typescript
this.form = new EsfsFormGroup(
  {
    firstName: new EsfsFormControlText('', { required: true, minLength: 3 }),
    age:       new EsfsFormControlNumber(null, { min: 0 }),
  },
  {},
  'USER',
  false
);
```

### New
```typescript
import { signal } from '@angular/core';
import { required, minLength, min } from '@angular/forms/signals';
import { createEsfsForm } from 'es-form-system';

interface IMyModel {
  firstName: string | null;
  age: number | null;
}

// In the component class:
readonly model = signal<IMyModel>({ firstName: null, age: null });

readonly myForm = createEsfsForm(
  this.model,
  {
    keyPrefix: 'USER',                        // translation key prefix
    persistToSessionStorage: 'my-form-key',   // optional — omit if not needed
    fields: {
      firstName: { fieldType: 'text' },
      age:       { fieldType: 'number' },
    },
  },
  (s) => {
    required(s.firstName);
    minLength(s.firstName as any, 3);  // cast: string|null doesn't satisfy ValueWithLengthOrSize
    min(s.age, 0);
  }
);
```

**`createEsfsForm()` signature:**
```typescript
createEsfsForm<TModel>(
  model: WritableSignal<TModel>,
  config?: {
    keyPrefix?: string | WritableSignal<string>;
    persistToSessionStorage?: string | false;
    fields?: Partial<Record<keyof TModel, IEsfsFieldMeta>>;
  },
  schema?: SchemaFn<TModel>   // from @angular/forms/signals
): IEsfsForm<TModel>
```

**`IEsfsForm<TModel>` shape:**
```typescript
{
  fields:    FieldTree<TModel>;                          // bind with [field]
  model:     WritableSignal<TModel>;                     // read/write the raw value
  keyPrefix: WritableSignal<string>;                     // change at runtime
  meta:      Partial<Record<keyof TModel, IEsfsFieldMeta>>;
}
```

---

## 3. Template Usage

### Old
```html
<form [esfsFormGroup]="form">
  <esfs-field name="firstName"></esfs-field>
  <esfs-field name="age"></esfs-field>
</form>
```

### New — Universal dispatcher (recommended)
```html
<form>
  @for (key of fieldKeys; track key) {
    <esfs-field
      [field]="$any(myForm.fields)[key]"
      [name]="key"
      [keyPrefix]="myForm.keyPrefix()"
      [meta]="$any(myForm.meta)[key]"
    />
  }
</form>
```
```typescript
readonly fieldKeys = Object.keys(this.myForm.meta) as (keyof IMyModel)[];
```

### New — Direct component (type-safe, for specific fields)
```html
<esfs-text
  [field]="myForm.fields.firstName"
  name="firstName"
  [keyPrefix]="myForm.keyPrefix()"
  [meta]="myForm.meta.firstName"
/>
<esfs-number
  [field]="myForm.fields.age"
  name="age"
  [keyPrefix]="myForm.keyPrefix()"
  [meta]="myForm.meta.age"
/>
```

**Component imports required:**
```typescript
imports: [EsfsFieldComponent]          // universal dispatcher
// OR individual components:
imports: [EsfsTextComponent, EsfsNumberComponent, ...]
```

---

## 4. Field Metadata Reference

All field types extend `IEsfsFieldMeta`:
```typescript
interface IEsfsFieldMeta {
  fieldType?:   IEsfsFieldType;   // REQUIRED for <esfs-field> dispatcher
  label?:       string | boolean; // false = hide label
  placeholder?: string | boolean; // false = hide placeholder
  disabled?:    boolean;
  iconBefore?:  string | false;
  iconAfter?:   string | false;
  textBefore?:  boolean;
  textAfter?:   boolean;
}
```

### Per-type metadata

| Field type | Interface | Key options |
|------------|-----------|-------------|
| `'text'` | `IEsfsTextMeta` | `type` (`'text'`\|`'email'`\|`'password'`\|...), `clearable`, `autocomplete` |
| `'number'` | `IEsfsNumberMeta` | `min`, `max`, `step` |
| `'checkbox'` | `IEsfsCheckboxMeta` | `style` (`'toggle'`\|`'classic'`) |
| `'date'` | `IEsfsDateMeta` | `min: Date`, `max: Date`, `futureOnly: boolean` |
| `'dropdown'` | `IEsfsDropdownMeta<T>` | `options: T[] \| Observable<T[]>`, `searchable`, `clearable`, `compareOptionsToValue` |
| `'radio'` | `IEsfsRadioMeta<T>` | `options: T[] \| Observable<T[]>`, `buttonStyle` |
| `'phone'` | `IEsfsPhoneMeta` | _(no extra options)_ |
| `'address'` | `IEsfsAddressMeta` | `countryOptions: {label, value}[]` |

**Option shape for dropdown/radio:**
```typescript
{ label: string; value: T }   // label is a translation key
```

---

## 5. Validation

Use the null-safe **`esfs` validator wrappers** exported from `es-form-system`. These handle `string | null` and `number | null` model fields without requiring casts:

```typescript
import {
  esfsRequired, esfsMinLength, esfsMaxLength,
  esfsMin, esfsMax, esfsEmail, esfsPattern
} from 'es-form-system';

createEsfsForm(model, config, (s) => {
  esfsRequired(s.email);
  esfsEmail(s.email);
  esfsRequired(s.password);
  esfsMinLength(s.password, 8);   // no cast needed
  esfsMin(s.age, 0);              // no cast needed
  esfsMax(s.age, 120);
  esfsPattern(s.code, /^[A-Z]+$/);
});
```

**Wrapper reference:**

| Wrapper | Equivalent Signal Forms fn | Null-safe? |
|---------|---------------------------|------------|
| `esfsRequired(path)` | `required(path)` | ✓ |
| `esfsEmail(path)` | `applyWhenValue` + `email` | ✓ |
| `esfsMinLength(path, n)` | `applyWhenValue` + `minLength` | ✓ |
| `esfsMaxLength(path, n)` | `applyWhenValue` + `maxLength` | ✓ |
| `esfsMin(path, n)` | `applyWhenValue` + `min` | ✓ |
| `esfsMax(path, n)` | `applyWhenValue` + `max` | ✓ |
| `esfsPattern(path, regexp)` | `applyWhenValue` + `pattern` | ✓ |

You can also use Signal Forms validators directly (`required`, `min`, etc. from `@angular/forms/signals`), but `minLength`/`maxLength` require a `as any` cast for nullable fields.

---

## 6. Reading Form State

```typescript
// Current model value (reactive signal)
this.myForm.model()

// Field-level state
const state = this.myForm.fields.firstName();  // FieldState<string|null>
state.value()     // current value
state.invalid()   // boolean
state.disabled()  // boolean
state.errors()    // ValidationError[] — each has .type: string

// Change keyPrefix at runtime
this.myForm.keyPrefix.set('ADMIN');
```

---

## 7. Error Display

Errors are displayed automatically by each field component via the `errorMessage` computed signal in `EsfsFieldComponentBase`. No extra wiring needed.

**Translation key lookup order** (first match wins):
1. `${keyPrefix}.${FIELD_NAME}.${ERROR_TYPE}` — e.g. `USER.FIRSTNAME.REQUIRED`
2. `${ERROR_TYPE}` — e.g. `REQUIRED`

Add translations to your i18n files:
```json
{
  "REQUIRED": "This field is required.",
  "MIN_LENGTH": "Minimum {{ requiredLength }} characters.",
  "EMAIL": "Enter a valid email address.",
  "USER": {
    "FIRSTNAME": {
      "REQUIRED": "First name is required."
    }
  }
}
```

---

## 8. Composite Field Values

### Phone
- Value format: `"countryCode/localNumber"` e.g. `"+32/123456789"` or `null`
- Model type: `string | null`

### Address
- Value type: `IEsfsAddressValue`
```typescript
interface IEsfsAddressValue {
  street:  string | null;
  number:  string | null;
  city:    string | null;
  zip:     number | null;
  country: string | null;
}
```

---

## 9. Session Storage

```typescript
createEsfsForm(model, {
  persistToSessionStorage: 'my-unique-key',  // auto-saves on every change
  // ...
});
```

Data is restored on init and saved on every model change. Remove the key to disable.

---

## 10. Component Imports Checklist

```typescript
// Remove these:
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { EsfsFormGroup, EsfsFormGroupDirective, EsfsFormControlText, ... } from 'es-form-system';

// Add these:
import { signal } from '@angular/core';
import { required, min, minLength, ... } from '@angular/forms/signals';
import {
  createEsfsForm,
  EsfsFieldComponent,      // universal dispatcher
  IEsfsAddressValue,       // if using address fields
} from 'es-form-system';
```

```typescript
@Component({
  imports: [
    CommonModule,
    EsfsFieldComponent,   // replaces EsfsFormGroupDirective
    // ReactiveFormsModule — REMOVE
  ],
})
```
