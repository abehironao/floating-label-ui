import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import samplePdfUrl from './assets/sample.pdf?url';
import sampleImageUrl from './assets/sample-image.svg?url';
import {
  FloatingFileIcons,
  type FloatingFileIconItem,
  type FloatingFileIconsProps,
} from './floating-file-icons';

const sampleFiles: FloatingFileIconItem[] = [
  { id: '1', name: '申込書.pdf', contentType: 'application/pdf' },
  { id: '2', name: '会場写真.svg', contentType: 'image/svg+xml' },
  {
    id: '3',
    name: '見積書.xlsx',
    contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  {
    id: '4',
    name: '議事録.docx',
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  {
    id: '5',
    name: '説明資料.pptx',
    contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  },
  { id: '6', name: '参加者一覧.csv', contentType: 'text/csv' },
  { id: '7', name: 'メモ.txt', contentType: 'text/plain' },
];

/** Returns a URL for the preview. In a real app, this is a signed URL from the server. */
const previewAction = (file: FloatingFileIconItem) => ({
  url: file.contentType.startsWith('image/') ? sampleImageUrl : samplePdfUrl,
});

/** Works like a real app: uploaded files go to the list, deleted files leave it. */
const ControlledFileIcons = (props: FloatingFileIconsProps) => {
  const [files, setFiles] = useState(props.files);
  return (
    <FloatingFileIcons
      {...props}
      files={files}
      onUpload={(file) => {
        setFiles((current) => [
          ...current,
          { id: crypto.randomUUID(), name: file.name, contentType: file.type },
        ]);
        props.onUpload?.(file);
      }}
      onDelete={(deleted) => {
        setFiles((current) => current.filter((file) => file.id !== deleted.id));
        props.onDelete?.(deleted);
      }}
    />
  );
};

const meta = {
  title: 'Floating/FloatingFileIcons',
  component: FloatingFileIcons,
  args: {
    label: '添付ファイル',
    files: [],
    onUpload: fn(),
    onDownload: fn(),
    onDelete: fn(),
  },
  render: (args) => <ControlledFileIcons {...args} />,
} satisfies Meta<typeof FloatingFileIcons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

/** The icon shows the file type. Hover or focus an icon to see the file name. */
export const WithFiles: Story = {
  args: { files: sampleFiles },
};

/** PDF and image files open a preview. Other files open the download dialog. */
export const WithPreview: Story = {
  args: { files: sampleFiles, previewAction },
};

export const Full: Story = {
  args: { files: sampleFiles.slice(0, 2), maxFiles: 2 },
};

/** Files that cannot be opened or deleted */
export const WithLockedFiles: Story = {
  args: {
    files: [
      { ...sampleFiles[0]!, deletable: false },
      { ...sampleFiles[2]!, disabled: true },
      sampleFiles[3]!,
    ],
  },
};

export const ReadOnly: Story = {
  args: { files: sampleFiles.slice(0, 3), readOnly: true },
};

export const WithError: Story = {
  args: { error: '申込書を添付してください' },
};

export const Disabled: Story = {
  args: { files: sampleFiles.slice(0, 3), disabled: true },
};

const dialog = () => within(screen.getByRole('alertdialog'));

export const DownloadWithConfirm: Story = {
  name: '🧪 テスト: 確認してダウンロード',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { files: sampleFiles },
  play: async ({ args, canvas, step }) => {
    await step('1. 「見積書.xlsx」のアイコンをクリックすると、確認ダイアログが開く', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '見積書.xlsx をダウンロード' }));
      await expect(await screen.findByRole('alertdialog')).toHaveAccessibleName(
        '見積書.xlsx をダウンロードします',
      );
    });

    await step('2. 「ダウンロード」を押すと、onDownload が呼ばれる', async () => {
      await userEvent.click(dialog().getByRole('button', { name: 'ダウンロード' }));
      await expect(args.onDownload).toHaveBeenCalledWith(sampleFiles[2]);
      await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    });
  },
};

export const Preview: Story = {
  name: '🧪 テスト: プレビュー',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { files: sampleFiles, previewAction },
  play: async ({ args, canvas, step }) => {
    await step('1. 「会場写真.svg」のアイコンをクリックすると、プレビューが開く', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '会場写真.svg をプレビュー' }));
      const preview = await screen.findByRole('dialog', { name: '会場写真.svg' });
      const image = await within(preview).findByRole('img', { name: '会場写真.svg' });
      // Wait for the open animation
      await waitFor(() => expect(image).toBeVisible());
    });

    await step('2. プレビューの中からダウンロードできる', async () => {
      await userEvent.click(screen.getByRole('button', { name: 'ダウンロード' }));
      await expect(args.onDownload).toHaveBeenCalledWith(sampleFiles[1]);
    });

    await step('3. Esc キーで閉じる', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
  },
};

export const DeleteMode: Story = {
  name: '🧪 テスト: 削除モード',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { files: [{ ...sampleFiles[0]!, deletable: false }, sampleFiles[2]!] },
  play: async ({ args, canvas, step }) => {
    const deleteMode = canvas.getByRole('button', { name: '削除モード' });

    await step('1. 削除モードにすると、アイコンが「削除」ボタンになる', async () => {
      await userEvent.click(deleteMode);
      await expect(deleteMode).toHaveAttribute('aria-pressed', 'true');
      await expect(canvas.getByRole('button', { name: '見積書.xlsx を削除' })).toBeEnabled();
    });

    await step('2. 削除できないファイルは押せない。追加ボタンも押せない', async () => {
      await expect(canvas.getByRole('button', { name: /申込書\.pdf/ })).toBeDisabled();
      await expect(canvas.getByRole('button', { name: 'ファイルを追加' })).toBeDisabled();
    });

    await step('3. 確認ダイアログで「キャンセル」を押すと、削除されない', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '見積書.xlsx を削除' }));
      await userEvent.click(dialog().getByRole('button', { name: 'キャンセル' }));
      await expect(args.onDelete).not.toHaveBeenCalled();
    });

    await step('4. もう一度押して「削除」を選ぶと、一覧から消える', async () => {
      await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
      await userEvent.click(canvas.getByRole('button', { name: '見積書.xlsx を削除' }));
      await userEvent.click(dialog().getByRole('button', { name: '削除' }));
      await expect(args.onDelete).toHaveBeenCalledWith(sampleFiles[2]);
      await waitFor(() =>
        expect(canvas.queryByRole('button', { name: /見積書\.xlsx/ })).not.toBeInTheDocument(),
      );
    });

    await step('5. 削除できるファイルがなくなると、削除モードは終わる', async () => {
      // While the dialog is closing, the rest of the page is hidden from screen readers
      await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
      await expect(canvas.queryByRole('button', { name: '削除モード' })).not.toBeInTheDocument();
      await expect(canvas.getByRole('button', { name: '申込書.pdf をダウンロード' })).toBeEnabled();
    });
  },
};

export const Upload: Story = {
  name: '🧪 テスト: アップロードと上限',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { files: [sampleFiles[0]!], maxFiles: 2, accept: '.pdf' },
  play: async ({ args, canvas, canvasElement, step }) => {
    // The file dialog cannot be opened in a test, so we set the file on the hidden input.
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;

    await step('1. PDF を 1 つアップロードすると、アイコンが増える', async () => {
      await userEvent.upload(input, new File(['x'], '見積書.pdf', { type: 'application/pdf' }));
      await expect(args.onUpload).toHaveBeenCalledWith(
        expect.objectContaining({ name: '見積書.pdf' }),
      );
      await expect(canvas.getByRole('button', { name: '見積書.pdf をダウンロード' })).toBeVisible();
    });

    await step('2. 上限の 2 個に達すると、追加ボタンが押せなくなる', async () => {
      await expect(
        canvas.getByRole('button', { name: 'ファイルを追加（2 個まで）' }),
      ).toBeDisabled();
    });
  },
};
