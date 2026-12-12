import { Directive, ElementRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { ValueAccessor } from './value-accessor';

@Directive({
  /* tslint:disable-next-line:directive-selector */
  selector: 'sami-select, sami-segmented, sami-radio-group, sami-combobox, sami-date-picker, sami-chip-group, sami-range, sami-time-picker, sami-color-picker, sami-rating, sami-list-group, sami-number-field, sami-time-slots, sami-weekly-hours, sami-transfer, sami-facet, sami-category-nav, sami-locale-picker, sami-quantity-stepper',
  host: {
    '(samiChange)': 'handleChangeEvent($event.target.value)'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SelectValueAccessor,
      multi: true
    }
  ]
})
export class SelectValueAccessor extends ValueAccessor {
  constructor(el: ElementRef) {
    super(el);
  }
}
