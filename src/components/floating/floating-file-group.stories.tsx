import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import {
  FloatingFileGroup,
  type FloatingFileGroupProps,
  type FloatingFileItem,
} from './floating-file-group';

const sampleFiles: FloatingFileItem[] = [
  { id: '1', name: '申込書.pdf', size: 120 * 1024 },
  { id: '2', name: '会場写真.jpg', size: 2.4 * 1024 * 1024 },
];

/** Works like a real app: added files go to the list, removed files leave it. */
const ControlledFileGroup = (props: FloatingFileGroupProps) => {
  const [files, setFiles] = useState(props.files);
  return (
    <FloatingFileGroup
      {...props}
      files={files}
      onAdd={(added) => {
        setFiles((current) => [
          ...current,
          ...added.map((file) => ({ id: crypto.randomUUID(), name: file.name, size: file.size })),
        ]);
        props.onAdd?.(added);
      }}
      onRemove={(removed) => {
        setFiles((current) => current.filter((file) => file.id !== removed.id));
        props.onRemove?.(removed);
      }}
    />
  );
};

const meta = {
  title: 'Floating/FloatingFileGroup',
  component: FloatingFileGroup,
  args: {
    label: '添付ファイル',
    files: [],
    onAdd: fn(),
    onRemove: fn(),
    onDownload: fn(),
  },
  render: (args) => <ControlledFileGroup {...args} />,
} satisfies Meta<typeof FloatingFileGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithFiles: Story = {
  args: { files: sampleFiles },
};

/** Tell the user the rules with `description`. The same rules are checked when files are added. */
export const WithRules: Story = {
  args: {
    accept: '.pdf,image/*',
    maxSize: 5 * 1024 * 1024,
    maxFiles: 3,
    files: sampleFiles,
    description: 'PDF または画像、1 ファイル 5 MB まで',
  },
};

export const Full: Story = {
  args: { maxFiles: 2, files: sampleFiles },
};

export const WithError: Story = {
  args: { error: '申込書を添付してください' },
};

export const Disabled: Story = {
  args: { files: sampleFiles, disabled: true },
};

export const LongFileName: Story = {
  args: {
    files: [
      {
        id: '1',
        name: '2026年度_イベント申込書_最終版_修正済み_本当の最終版_コピー.pdf',
        size: 340 * 1024,
      },
    ],
  },
};

const pdf = (name: string, bytes = 1024) =>
  new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });

/** Drop files like a person drags them from the desktop. */
const dropFiles = (target: HTMLElement, files: File[]) => {
  const dataTransfer = new DataTransfer();
  files.forEach((file) => dataTransfer.items.add(file));
  // Real browser events, so the files reach the component as they do from the desktop
  for (const type of ['dragenter', 'dragover', 'drop']) {
    target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
  }
};

export const AddWithButton: Story = {
  name: '🧪 テスト: ボタンで追加する',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, canvasElement, step }) => {
    await step('1. 「ファイルを追加」ボタンから 2 つ選ぶ', async () => {
      await expect(canvas.getByRole('button', { name: /ファイルを追加/ })).toBeEnabled();
      // The file dialog cannot be opened in a test, so we set the files on the hidden input.
      const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
      await userEvent.upload(input, [pdf('申込書.pdf'), pdf('見積書.pdf')]);
    });

    await step('2. 一覧に 2 つ表示される', async () => {
      await expect(args.onAdd).toHaveBeenCalledTimes(1);
      const list = canvas.getByRole('list', { name: '添付ファイルの一覧' });
      await expect(list).toHaveTextContent('申込書.pdf');
      await expect(list).toHaveTextContent('見積書.pdf');
    });
  },
};

export const AddWithDragAndDrop: Story = {
  name: '🧪 テスト: ドラッグ＆ドロップで追加する',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    await step('1. ファイルをドロップする', async () => {
      dropFiles(canvas.getByRole('button', { name: /ファイルを追加/ }), [pdf('申込書.pdf')]);
    });

    await step('2. 一覧に表示される', async () => {
      await expect(args.onAdd).toHaveBeenCalledWith([
        expect.objectContaining({ name: '申込書.pdf' }),
      ]);
      await expect(canvas.getByText('申込書.pdf')).toBeVisible();
    });
  },
};

export const DownloadAndRemove: Story = {
  name: '🧪 テスト: ダウンロードと削除',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { files: sampleFiles },
  play: async ({ args, canvas, step }) => {
    await step('1. 「申込書.pdf をダウンロード」ボタンを押す', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '申込書.pdf をダウンロード' }));
      await expect(args.onDownload).toHaveBeenCalledWith(sampleFiles[0]);
    });

    await step('2. 「会場写真.jpg を削除」ボタンを押すと、一覧から消える', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '会場写真.jpg を削除' }));
      await expect(args.onRemove).toHaveBeenCalledWith(sampleFiles[1]);
      await expect(canvas.queryByText('会場写真.jpg')).not.toBeInTheDocument();
    });
  },
};

export const RejectInvalidFiles: Story = {
  name: '🧪 テスト: 形式とサイズのチェック',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { accept: '.pdf', maxSize: 1024 * 1024, description: 'PDF、1 MB まで' },
  play: async ({ args, canvas, step }) => {
    const dropZone = canvas.getByRole('button', { name: /ファイルを追加/ });

    await step(
      '1. PDF 以外と 1 MB を超える PDF と、正しい PDF をまとめてドロップする',
      async () => {
        dropFiles(dropZone, [
          new File(['x'], 'setup.exe', { type: 'application/octet-stream' }),
          pdf('大きい資料.pdf', 2 * 1024 * 1024),
          pdf('申込書.pdf'),
        ]);
      },
    );

    await step('2. 正しい PDF だけが追加される', async () => {
      await expect(args.onAdd).toHaveBeenCalledWith([
        expect.objectContaining({ name: '申込書.pdf' }),
      ]);
      await expect(canvas.getByText('申込書.pdf')).toBeVisible();
    });

    await step('3. 追加できなかった理由が、エラーとして読み上げられる', async () => {
      const group = canvas.getByRole('group', { name: '添付ファイル' });
      await expect(group).toHaveAccessibleDescription(/setup\.exe は対応していない形式です/);
      await expect(group).toHaveAccessibleDescription(/大きい資料\.pdf は 1\.0 MB を超えています/);
    });
  },
};

export const MaxFiles: Story = {
  name: '🧪 テスト: ファイル数の上限',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { maxFiles: 2 },
  play: async ({ args, canvas, step }) => {
    const dropZone = canvas.getByRole('button', { name: /ファイルを追加/ });

    await step('1. 上限 2 個のところに 3 つドロップする', async () => {
      dropFiles(dropZone, [pdf('1.pdf'), pdf('2.pdf'), pdf('3.pdf')]);
    });

    await step('2. 2 つだけ追加され、残りはエラーになる', async () => {
      await expect(args.onAdd).toHaveBeenCalledWith([
        expect.objectContaining({ name: '1.pdf' }),
        expect.objectContaining({ name: '2.pdf' }),
      ]);
      await expect(canvas.getByText(/3\.pdf は追加できませんでした/)).toBeVisible();
    });

    await step('3. 上限に達したので、追加ボタンが押せなくなる', async () => {
      await expect(canvas.getByRole('button', { name: /上限に達しました/ })).toBeDisabled();
    });
  },
};
