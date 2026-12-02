import type { RowData } from '@tanstack/react-table';
import { FloatingInput, type FloatingInputProps } from '@/components/floating/floating-input';
import { ColumnFilter, type FilterableFeatures, type FilterFieldProps } from './column-filter';

export type FilterFloatingInputProps<
  TFeatures extends FilterableFeatures,
  TData extends RowData,
> = Omit<FloatingInputProps, 'value' | 'onValueChange'> & FilterFieldProps<TFeatures, TData>;

/** Text filter. Use `filterFn: 'includesString'` on the column. */
export const FilterFloatingInput = <TFeatures extends FilterableFeatures, TData extends RowData>({
  table,
  columnId,
  ...props
}: FilterFloatingInputProps<TFeatures, TData>) => (
  <ColumnFilter<TFeatures, TData, string> table={table} columnId={columnId}>
    {(value, setValue) => <FloatingInput {...props} value={value} onValueChange={setValue} />}
  </ColumnFilter>
);
