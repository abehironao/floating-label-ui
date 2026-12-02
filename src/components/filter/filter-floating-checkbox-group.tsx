import type { RowData } from '@tanstack/react-table';
import {
  FloatingCheckboxGroup,
  type FloatingCheckboxGroupProps,
} from '@/components/floating/floating-checkbox-group';
import { ColumnFilter, type FilterableFeatures, type FilterFieldProps } from './column-filter';

export type FilterFloatingCheckboxGroupProps<
  TFeatures extends FilterableFeatures,
  TData extends RowData,
> = Omit<FloatingCheckboxGroupProps, 'value' | 'onValueChange'> &
  FilterFieldProps<TFeatures, TData>;

/**
 * Shows rows that match one of the checked options. Use `filterFn: 'arrHas'` on the column.
 * When nothing is checked, the filter is removed and all rows are shown.
 */
export const FilterFloatingCheckboxGroup = <
  TFeatures extends FilterableFeatures,
  TData extends RowData,
>({
  table,
  columnId,
  ...props
}: FilterFloatingCheckboxGroupProps<TFeatures, TData>) => (
  <ColumnFilter<TFeatures, TData, string[]> table={table} columnId={columnId}>
    {(value, setValue) => (
      <FloatingCheckboxGroup {...props} value={value} onValueChange={setValue} />
    )}
  </ColumnFilter>
);
