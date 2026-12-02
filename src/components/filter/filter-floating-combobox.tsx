import type { RowData } from '@tanstack/react-table';
import {
  FloatingCombobox,
  type FloatingComboboxProps,
} from '@/components/floating/floating-combobox';
import { ColumnFilter, type FilterableFeatures, type FilterFieldProps } from './column-filter';

export type FilterFloatingComboboxProps<
  TFeatures extends FilterableFeatures,
  TData extends RowData,
> = Omit<FloatingComboboxProps, 'value' | 'onValueChange'> & FilterFieldProps<TFeatures, TData>;

/**
 * Filter with search. Use `filterFn: 'equalsString'` on the column.
 * Select the same option again to remove the filter.
 */
export const FilterFloatingCombobox = <
  TFeatures extends FilterableFeatures,
  TData extends RowData,
>({
  table,
  columnId,
  ...props
}: FilterFloatingComboboxProps<TFeatures, TData>) => (
  <ColumnFilter<TFeatures, TData, string> table={table} columnId={columnId}>
    {(value, setValue) => <FloatingCombobox {...props} value={value} onValueChange={setValue} />}
  </ColumnFilter>
);
