import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { attendanceOptions, prefectureOptions, staffOptions } from '@/components/floating/fixtures';
import type { FloatingOption } from '@/components/floating/types';
import { floatingFilterFns } from './filter-fns';
import { FilterFloatingCheckboxGroup } from './filter-floating-checkbox-group';
import { FilterFloatingCombobox } from './filter-floating-combobox';
import { FilterFloatingInput } from './filter-floating-input';
import { FilterFloatingRadioGroup } from './filter-floating-radio-group';
import { FilterFloatingSelect } from './filter-floating-select';

/* ---------- Sample data (fictional) ---------- */

const eventOptions: FloatingOption[] = [
  { label: 'React 入門ハンズオン', value: 'react' },
  { label: 'TypeScript 勉強会', value: 'typescript' },
  { label: 'デザイン思考ワークショップ', value: 'design' },
];

const statusOptions: FloatingOption[] = [
  { label: '確定', value: 'confirmed' },
  { label: '仮予約', value: 'pending' },
  { label: 'キャンセル', value: 'canceled' },
];

const names = [
  '山田 太郎',
  '佐々木 美穂',
  '田村 拓也',
  '松本 彩',
  '井上 誠',
  '木村 優子',
  '林 大樹',
  '清水 杏',
  '山口 健',
  '森 千尋',
];

type Reservation = {
  id: string;
  name: string;
  event: string;
  prefecture: string;
  staff: string;
  attendance: string;
  status: string;
};

/** 30 reservations. The values are spread with simple math, so they are the same every time. */
const reservations: Reservation[] = Array.from({ length: 30 }, (_, i) => ({
  id: `R-${String(i + 1).padStart(4, '0')}`,
  name: names[i % names.length]!,
  event: eventOptions[i % 3]!.value,
  prefecture: prefectureOptions[(i * 3) % prefectureOptions.length]!.value,
  staff: staffOptions[(i * 7) % staffOptions.length]!.value,
  attendance: attendanceOptions[Math.floor(i / 5) % 2]!.value,
  status: statusOptions[Math.floor(i / 3) % 3]!.value,
}));

const labelOf = (options: FloatingOption[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

/* ---------- Table ---------- */

const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: floatingFilterFns,
});

const columnHelper = createColumnHelper<typeof features, Reservation>();

const columns = columnHelper.columns([
  columnHelper.accessor('id', { header: '予約 ID' }),
  columnHelper.accessor('name', { header: '氏名', filterFn: 'includesString' }),
  columnHelper.accessor('event', {
    header: 'イベント',
    filterFn: 'equalsString',
    cell: (info) => labelOf(eventOptions, info.getValue()),
  }),
  columnHelper.accessor('prefecture', {
    header: '都道府県',
    filterFn: 'equalsString',
    cell: (info) => labelOf(prefectureOptions, info.getValue()),
  }),
  columnHelper.accessor('staff', {
    header: '担当者',
    filterFn: 'equalsString',
    cell: (info) => labelOf(staffOptions, info.getValue()),
  }),
  columnHelper.accessor('attendance', {
    header: '参加方法',
    filterFn: 'equalsString',
    cell: (info) => labelOf(attendanceOptions, info.getValue()),
  }),
  columnHelper.accessor('status', {
    header: '状態',
    filterFn: 'arrHas',
    cell: (info) => labelOf(statusOptions, info.getValue()),
  }),
]);

const ReservationTable = () => {
  // `() => null`: this component does not re-render on state changes.
  // Only the parts inside table.Subscribe (and each filter) re-render.
  const table = useTable({ features, columns, data: reservations }, () => null);

  return (
    <div className="grid gap-4">
      {/* items-end: group fields have the label above the border, so align the bottoms */}
      <section aria-label="フィルター" className="grid items-end gap-3 sm:grid-cols-3">
        <FilterFloatingInput table={table} columnId="name" label="氏名" />
        <FilterFloatingSelect
          table={table}
          columnId="event"
          label="イベント"
          options={eventOptions}
        />
        <FilterFloatingSelect
          table={table}
          columnId="prefecture"
          label="都道府県"
          options={prefectureOptions}
        />
        <FilterFloatingCombobox
          table={table}
          columnId="staff"
          label="担当者"
          options={staffOptions}
        />
        <FilterFloatingRadioGroup
          table={table}
          columnId="attendance"
          label="参加方法"
          options={attendanceOptions}
          className="sm:col-span-2"
        />
        <FilterFloatingCheckboxGroup
          table={table}
          columnId="status"
          label="状態"
          options={statusOptions}
          className="sm:col-span-2"
        />
        <div className="flex justify-end">
          <Button variant="outline" onClick={() => table.resetColumnFilters()}>
            リセット
          </Button>
        </div>
      </section>

      <table.Subscribe selector={(state) => ({ columnFilters: state.columnFilters })}>
        {() => {
          const rows = table.getRowModel().rows;
          return (
            <>
              <p role="status" className="text-sm text-muted-foreground">
                {reservations.length} 件中 {rows.length} 件
              </p>
              <Table aria-label="予約一覧">
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          <table.FlexRender header={header} />
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {rows.length ? (
                    rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getAllCells().map((cell) => (
                          <TableCell key={cell.id}>
                            <table.FlexRender cell={cell} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center">
                        該当する予約はありません
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </>
          );
        }}
      </table.Subscribe>
    </div>
  );
};

/**
 * A reservation list filtered with the floating components and TanStack Table v9.
 * The filters fit in one line like the other fields, so many of them fit above the table.
 */
const meta = {
  title: 'Filter/ReservationTable',
  component: ReservationTable,
  parameters: { wide: true },
} satisfies Meta<typeof ReservationTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/* ---------- Tests ---------- */

type Canvas = ReturnType<typeof within>;

/** The data rows of the table (without the header row) */
const bodyRows = (canvas: Canvas) => {
  const table = canvas.getByRole('table', { name: '予約一覧' });
  return within(table).getAllByRole('row').slice(1);
};

/** The text of one column in every row */
const columnTexts = (canvas: Canvas, column: number) =>
  bodyRows(canvas).map((row) => within(row).getAllByRole('cell')[column]!.textContent);

const expectCount = async (canvas: Canvas, count: number) =>
  expect(canvas.getByRole('status')).toHaveTextContent(`${reservations.length} 件中 ${count} 件`);

const NAME = 1;
const PREFECTURE = 3;
const STATUS = 6;

export const FilterByText: Story = {
  name: '🧪 テスト: 氏名の一部で絞り込む',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ canvas, step }) => {
    await step('1. 最初は全件（30 件）が表示されている', async () => {
      await expectCount(canvas, 30);
    });

    await step('2. 氏名に「山」と入力すると、「山」を含む行だけが残る', async () => {
      await userEvent.type(canvas.getByRole('textbox', { name: '氏名' }), '山');
      const expected = reservations.filter((r) => r.name.includes('山')).length;
      await expectCount(canvas, expected);
      for (const name of columnTexts(canvas, NAME)) await expect(name).toContain('山');
    });
  },
};

export const CombineFilters: Story = {
  name: '🧪 テスト: 複数のフィルターを組み合わせる',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ canvas, step }) => {
    await step('1. 都道府県で「東京都」を選ぶ', async () => {
      await userEvent.click(canvas.getByRole('combobox', { name: '都道府県' }));
      await userEvent.click(await screen.findByRole('option', { name: '東京都' }));
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
      await expectCount(canvas, reservations.filter((r) => r.prefecture === 'tokyo').length);
    });

    await step(
      '2. 状態で「確定」と「仮予約」をチェックすると、両方の条件に合う行だけが残る',
      async () => {
        await userEvent.click(canvas.getByRole('checkbox', { name: '確定' }));
        await userEvent.click(canvas.getByRole('checkbox', { name: '仮予約' }));
        const expected = reservations.filter(
          (r) => r.prefecture === 'tokyo' && ['confirmed', 'pending'].includes(r.status),
        ).length;
        await expectCount(canvas, expected);
        for (const prefecture of columnTexts(canvas, PREFECTURE)) {
          await expect(prefecture).toBe('東京都');
        }
        for (const status of columnTexts(canvas, STATUS)) {
          await expect(['確定', '仮予約']).toContain(status);
        }
      },
    );

    await step('3. チェックを全部外すと、状態のフィルターが外れる', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: '確定' }));
      await userEvent.click(canvas.getByRole('checkbox', { name: '仮予約' }));
      await expectCount(canvas, reservations.filter((r) => r.prefecture === 'tokyo').length);
    });

    await step('4. 「すべて」を選ぶと、都道府県のフィルターも外れて全件に戻る', async () => {
      await userEvent.click(canvas.getByRole('combobox', { name: '都道府県' }));
      await userEvent.click(await screen.findByRole('option', { name: 'すべて' }));
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
      await expectCount(canvas, 30);
    });
  },
};

export const NoResultsAndReset: Story = {
  name: '🧪 テスト: 該当なしとリセット',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ canvas, step }) => {
    const nameFilter = canvas.getByRole('textbox', { name: '氏名' });

    await step('1. 合う行がないと「該当する予約はありません」と表示する', async () => {
      await userEvent.click(canvas.getByRole('radio', { name: 'オンライン' }));
      await userEvent.type(nameFilter, '存在しない名前');
      await expectCount(canvas, 0);
      await expect(canvas.getByText('該当する予約はありません')).toBeVisible();
    });

    await step('2. リセットを押すと、全部のフィルターが外れ、入力欄も元に戻る', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
      await expectCount(canvas, 30);
      await expect(nameFilter).toHaveValue('');
      await expect(canvas.getByRole('radio', { name: 'すべて' })).toBeChecked();
    });
  },
};
