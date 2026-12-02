import type { RowData } from '@tanstack/react-table';
import { FloatingSelect, type FloatingSelectProps } from '@/components/floating/floating-select';
import { ColumnFilter, type FilterableFeatures, type FilterFieldProps } from './column-filter';

/** The value of the "all" option. It is never stored in the filter. */
const ALL = '__all__';

export type FilterFloatingSelectProps<
  TFeatures extends FilterableFeatures,
  TData extends RowData,
> = Omit<FloatingSelectProps, 'value' | 'onValueChange'> &
  FilterFieldProps<TFeatures, TData> & {
    /** Label of the first option that removes the filter. Default: "すべて" */
    allLabel?: string;
  };

/**
 * Filter that keeps rows with the same value. Use `filterFn: 'equalsString'` on the column.
 * The first option ("すべて") removes the filter.
 */
export const FilterFloatingSelect = <TFeatures extends FilterableFeatures, TData extends RowData>({
  table,
  columnId,
  options,
  allLabel = 'すべて',
  ...props
}: FilterFloatingSelectProps<TFeatures, TData>) => (
  <ColumnFilter<TFeatures, TData, string> table={table} columnId={columnId}>
    {(value, setValue) => (
      <FloatingSelect
        {...props}
        options={[{ label: allLabel, value: ALL }, ...options]}
        value={value ?? ALL}
        onValueChange={(next) => setValue(next === ALL ? undefined : next)}
      />
    )}
  </ColumnFilter>
);
