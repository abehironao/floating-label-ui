import type { RowData } from '@tanstack/react-table';
import {
  FloatingRadioGroup,
  type FloatingRadioGroupProps,
} from '@/components/floating/floating-radio-group';
import { ColumnFilter, type FilterableFeatures, type FilterFieldProps } from './column-filter';

/** The value of the "all" option. It is never stored in the filter. */
const ALL = '__all__';

export type FilterFloatingRadioGroupProps<
  TFeatures extends FilterableFeatures,
  TData extends RowData,
> = Omit<FloatingRadioGroupProps, 'value' | 'onValueChange'> &
  FilterFieldProps<TFeatures, TData> & {
    /** Label of the first option that removes the filter. Default: "すべて" */
    allLabel?: string;
  };

/**
 * Filter that keeps rows with the same value. Use `filterFn: 'equalsString'` on the column.
 * The first option ("すべて") removes the filter.
 */
export const FilterFloatingRadioGroup = <
  TFeatures extends FilterableFeatures,
  TData extends RowData,
>({
  table,
  columnId,
  options,
  allLabel = 'すべて',
  ...props
}: FilterFloatingRadioGroupProps<TFeatures, TData>) => (
  <ColumnFilter<TFeatures, TData, string> table={table} columnId={columnId}>
    {(value, setValue) => (
      <FloatingRadioGroup
        {...props}
        options={[{ label: allLabel, value: ALL }, ...options]}
        value={value ?? ALL}
        onValueChange={(next) => setValue(next === ALL ? undefined : next)}
      />
    )}
  </ColumnFilter>
);
