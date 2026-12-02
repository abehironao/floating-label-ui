import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { staffOptions } from './fixtures';
import { FloatingCombobox, type FloatingComboboxProps } from './floating-combobox';

const ControlledCombobox = (props: FloatingComboboxProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <FloatingCombobox
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        props.onValueChange?.(next);
      }}
    />
  );
};

const meta = {
  title: 'Floating/FloatingCombobox',
  component: FloatingCombobox,
  args: { label: '担当者', options: staffOptions, onValueChange: fn() },
  render: (args) => <ControlledCombobox {...args} />,
} satisfies Meta<typeof FloatingCombobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Selected: Story = {
  args: { value: 'tanaka' },
};

export const WithError: Story = {
  args: { error: '担当者を選択してください' },
};

export const Disabled: Story = {
  args: { value: 'tanaka', disabled: true },
};

/** Options that cannot be selected (e.g. on leave) are grayed out. */
export const WithDisabledOption: Story = {
  args: {
    options: staffOptions.map((option) =>
      option.value === 'suzuki'
        ? { ...option, label: '鈴木 一郎（休職中）', disabled: true }
        : option,
    ),
  },
};

/** Type part of the name to narrow the list, then select it. */
export const SearchAndSelect: Story = {
  name: '🧪 テスト: 検索して選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole('combobox', { name: '担当者' });

    await step('1. クリックしてリストを開く', async () => {
      await userEvent.click(trigger);
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    await step('2. 「田中」と入力すると、候補が 1 件に絞られる', async () => {
      await userEvent.type(await screen.findByPlaceholderText('検索'), '田中');
      await expect(screen.getAllByRole('option')).toHaveLength(1);
    });

    await step('3. 「田中 健太」を選ぶと、値が入り、リストが閉じる', async () => {
      await userEvent.click(screen.getByRole('option', { name: '田中 健太' }));
      await expect(args.onValueChange).toHaveBeenCalledWith('tanaka');
      await expect(trigger).toHaveTextContent('田中 健太');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  },
};

/** Selecting the same option again clears the value. */
export const ClearBySelectingAgain: Story = {
  name: '🧪 テスト: もう一度選ぶと解除',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { value: 'tanaka' },
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole('combobox', { name: '担当者' });

    await step('1. 「田中 健太」が選ばれた状態で、リストを開く', async () => {
      await expect(trigger).toHaveTextContent('田中 健太');
      await userEvent.click(trigger);
    });

    await step('2. 「田中 健太」をもう一度選ぶ', async () => {
      await userEvent.click(await screen.findByRole('option', { name: '田中 健太' }));
    });

    await step('3. 値が解除される', async () => {
      await expect(args.onValueChange).toHaveBeenCalledWith(undefined);
      await expect(trigger).toHaveTextContent('');
    });

    await step(
      '4. フォーカスはボタンに戻るが、ラベルは下がったまま（バウンスしない）',
      async () => {
        // Focus goes back to the trigger for keyboard users.
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(trigger.closest('[data-floated]')).toHaveAttribute('data-floated', 'false');
      },
    );
  },
};

/** A message is shown when no option matches. */
export const NoResults: Story = {
  name: '🧪 テスト: 該当なし',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  parameters: {
    a11y: {
      config: {
        // cmdk keeps an empty listbox when nothing matches. This is a known cmdk behavior.
        rules: [{ id: 'aria-required-children', enabled: false }],
      },
    },
  },
  play: async ({ canvas, step }) => {
    await step('1. クリックしてリストを開く', async () => {
      await userEvent.click(canvas.getByRole('combobox', { name: '担当者' }));
    });

    await step('2. 該当しない文字「zzz」を入力する', async () => {
      await userEvent.type(await screen.findByPlaceholderText('検索'), 'zzz');
    });

    await step('3. 「見つかりません」と表示される', async () => {
      await expect(await screen.findByText('見つかりません')).toBeVisible();
    });
  },
};
