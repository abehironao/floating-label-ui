import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { prefectureOptions } from './fixtures';
import { FloatingSelect, type FloatingSelectProps } from './floating-select';

const ControlledSelect = (props: FloatingSelectProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <FloatingSelect
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        props.onValueChange?.(next);
      }}
    />
  );
};

/** Wait for the close animation, so the a11y check sees the final page */
const waitForListToClose = () =>
  waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());

const meta = {
  title: 'Floating/FloatingSelect',
  component: FloatingSelect,
  args: { label: '都道府県', options: prefectureOptions, onValueChange: fn() },
  render: (args) => <ControlledSelect {...args} />,
} satisfies Meta<typeof FloatingSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Selected: Story = {
  args: { value: 'osaka' },
};

export const WithError: Story = {
  args: { error: '都道府県を選択してください' },
};

export const Disabled: Story = {
  args: { value: 'tokyo', disabled: true },
};

/** Options that cannot be selected (e.g. out of stock) are grayed out. */
export const WithDisabledOption: Story = {
  args: {
    label: 'サイズ',
    options: [
      { label: 'S', value: 's' },
      { label: 'M（在庫切れ）', value: 'm', disabled: true },
      { label: 'L', value: 'l' },
    ],
  },
};

/** Open the list with a click and select an option. */
export const SelectWithMouse: Story = {
  name: '🧪 テスト: マウスで選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole('combobox', { name: '都道府県' });

    await step('1. クリックしてリストを開く', async () => {
      await userEvent.click(trigger);
    });

    await step('2. 「大阪府」をクリックする', async () => {
      // The list is rendered in a portal, outside the story canvas
      await userEvent.click(await screen.findByRole('option', { name: '大阪府' }));
      await waitForListToClose();
    });

    await step('3. 「大阪府」が選ばれている', async () => {
      await expect(args.onValueChange).toHaveBeenCalledWith('osaka');
      await expect(trigger).toHaveTextContent('大阪府');
    });
  },
};

/** Tab to the field, open it with Enter, and select with the arrow keys. */
export const SelectWithKeyboard: Story = {
  name: '🧪 テスト: キーボードで選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole('combobox', { name: '都道府県' });

    await step('1. Tab キーでフォーカスを移動する', async () => {
      await userEvent.tab();
      await expect(trigger).toHaveFocus();
    });

    await step('2. Enter キーでリストを開く', async () => {
      await userEvent.keyboard('{Enter}');
      await screen.findByRole('listbox');
    });

    await step('3. ↓ キーで 1 つ下に移動し、Enter キーで選ぶ', async () => {
      await userEvent.keyboard('{ArrowDown}{Enter}');
      await waitForListToClose();
    });

    await step('4. 「東京都」が選ばれている', async () => {
      await expect(args.onValueChange).toHaveBeenCalledWith('tokyo');
      await expect(trigger).toHaveTextContent('東京都');
    });
  },
};
