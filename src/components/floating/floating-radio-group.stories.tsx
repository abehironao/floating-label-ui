import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { attendanceOptions } from './fixtures';
import { FloatingRadioGroup, type FloatingRadioGroupProps } from './floating-radio-group';

const ControlledRadioGroup = (props: FloatingRadioGroupProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <FloatingRadioGroup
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
  title: 'Floating/FloatingRadioGroup',
  component: FloatingRadioGroup,
  args: { label: '参加方法', options: attendanceOptions, onValueChange: fn() },
  render: (args) => <ControlledRadioGroup {...args} />,
} satisfies Meta<typeof FloatingRadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Selected: Story = {
  args: { value: 'online' },
};

export const WithDescription: Story = {
  args: { description: 'オンラインの方には、前日に URL をお送りします' },
};

export const WithError: Story = {
  args: { error: '参加方法を選択してください' },
};

export const Disabled: Story = {
  args: { value: 'venue', disabled: true },
};

/** Options that cannot be selected (e.g. full) are grayed out. */
export const WithDisabledOption: Story = {
  args: {
    options: attendanceOptions.map((option) =>
      option.value === 'venue' ? { ...option, label: '会場（満席）', disabled: true } : option,
    ),
  },
};

export const Vertical: Story = {
  args: {
    label: 'お支払い方法',
    orientation: 'vertical',
    options: [
      { label: 'クレジットカード', value: 'card' },
      { label: '銀行振込', value: 'bank' },
      { label: 'コンビニ払い', value: 'store' },
    ],
  },
};

export const SelectWithMouse: Story = {
  name: '🧪 テスト: マウスで選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    await step('1. 「会場」をクリックする', async () => {
      await userEvent.click(canvas.getByRole('radio', { name: '会場' }));
      await expect(args.onValueChange).toHaveBeenLastCalledWith('venue');
    });

    await step('2. 「オンライン」の文字をクリックすると、選択が切り替わる', async () => {
      await userEvent.click(canvas.getByText('オンライン'));
      await expect(canvas.getByRole('radio', { name: 'オンライン' })).toBeChecked();
      await expect(canvas.getByRole('radio', { name: '会場' })).not.toBeChecked();
      await expect(args.onValueChange).toHaveBeenLastCalledWith('online');
    });
  },
};

/** Standard radio group keys: Tab to enter, arrow keys to change the selection. */
export const SelectWithKeyboard: Story = {
  name: '🧪 テスト: キーボードで選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { value: 'venue' },
  play: async ({ args, canvas, step }) => {
    await step('1. Tab キーで、選択中の「会場」に移動する', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('radio', { name: '会場' })).toHaveFocus();
    });

    await step('2. → キーで「オンライン」が選ばれる', async () => {
      // Hold the key down like a person does. Radix moves the focus a moment after keydown,
      // and selects the option only while the arrow key is still pressed.
      await userEvent.keyboard('{ArrowRight>}');
      await waitFor(() => expect(canvas.getByRole('radio', { name: 'オンライン' })).toBeChecked());
      await userEvent.keyboard('{/ArrowRight}');
      await expect(args.onValueChange).toHaveBeenLastCalledWith('online');
    });
  },
};

export const GroupName: Story = {
  name: '🧪 テスト: グループの名前',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { required: true },
  play: async ({ canvas, step }) => {
    await step('1. ラジオグループの名前はラベル（* は含まない）', async () => {
      await expect(canvas.getByRole('radiogroup', { name: '参加方法' })).toBeRequired();
    });
  },
};
