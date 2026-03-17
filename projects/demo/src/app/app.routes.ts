import { Routes } from '@angular/router';
import { OverviewComponent } from './pages/overview/overview.component';
import { TextPageComponent } from './pages/text/text.component';
import { NumberPageComponent } from './pages/number/number.component';
import { CheckboxPageComponent } from './pages/checkbox/checkbox.component';

import { RadioPageComponent } from './pages/radio/radio.component';
import { DropdownPageComponent } from './pages/dropdown/dropdown.component';
import { DatePageComponent } from './pages/date/date.component';
import { PhonePageComponent } from './pages/phone/phone.component';
import { AddressPageComponent } from './pages/address/address.component';

export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', component: OverviewComponent },
  { path: 'text', component: TextPageComponent },
  { path: 'number', component: NumberPageComponent },
  { path: 'checkbox', component: CheckboxPageComponent },
  { path: 'radio', component: RadioPageComponent },
  { path: 'dropdown', component: DropdownPageComponent },
  { path: 'date', component: DatePageComponent },
  { path: 'phone', component: PhonePageComponent },
  { path: 'address', component: AddressPageComponent },
];
