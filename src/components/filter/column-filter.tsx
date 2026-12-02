import {
  Subscribe,
  type ColumnFiltersState,
  type DeepKeys,
  type RowData,
  type Table,
  type TableFeature,
  type TableFeatures,
} from '@tanstack/react-table';
import type { ReactNode } from 'react';

/** Tables that can be filtered: `columnFilteringFeature` must be in `features`. */
export type FilterableFeatures = TableFeatures & { columnFilteringFeature: TableFeature };

/** Props that every filter wrapper adds: the table and the column to filter. */
export type FilterFieldProps<TFeatures extends FilterableFeatures, TData extends RowData> = {
  table: Table<TFeatures, TData>;
  /** Only the keys of a row can be used, e.g. "name" or "event.title" */
  columnId: DeepKeys<TData>;
};

/**
 * Reads the filter value of one column and gives a setter to `children`.
 * It re-renders only when this column's filter value changes.
 * Empty values (undefined, '' or []) remove the filter.
 */
export const ColumnFilter = <TFeatures extends FilterableFeatures, TData extends RowData, TValue>({
  table,
  columnId,
  children,
}: FilterFieldProps<TFeatures, TData> & {
  children: (value: TValue | undefined, setValue: (value: TValue | undefined) => void) => ReactNode;
}) => {
  // TFeatures is generic here, so TypeScript cannot see the filter APIs on its own.
  // FilterableFeatures makes sure they exist for the caller.
  const column = table.getColumn(columnId) as
    { setFilterValue: (value: unknown) => void } | undefined;
  if (!column) throw new Error(`Column "${columnId}" was not found in the table`);

  const setValue = (value: TValue | undefined) => {
    const empty = value === undefined || value === '' || (Array.isArray(value) && !value.length);
    column.setFilterValue(empty ? undefined : value);
  };

  return (
    <Subscribe
      source={table.store}
      selector={(state) =>
        (state as { columnFilters?: ColumnFiltersState }).columnFilters?.find(
          (filter) => filter.id === columnId,
        )?.value as TValue | undefined
      }
    >
      {(value: TValue | undefined) => children(value, setValue)}
    </Subscribe>
  );
};
