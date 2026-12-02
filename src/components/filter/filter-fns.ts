import {
  filterFn_arrHas,
  filterFn_equalsString,
  filterFn_includesString,
} from '@tanstack/react-table';

/**
 * Filter functions that fit the filter wrappers.
 * Register them in `tableFeatures({ filterFns })` and set `filterFn` on each column.
 *
 * - includesString: FilterFloatingInput (part of the text, ignores case)
 * - equalsString: FilterFloatingSelect / Combobox / RadioGroup (the same value)
 * - arrHas: FilterFloatingCheckboxGroup (one of the checked values)
 */
export const floatingFilterFns = {
  includesString: filterFn_includesString,
  equalsString: filterFn_equalsString,
  arrHas: filterFn_arrHas,
};
