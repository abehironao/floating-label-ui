import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { interestOptions } from './fixtures';
import { FloatingCheckboxGroup, type FloatingCheckboxGroupProps } from './floating-checkbox-group';

const ControlledCheckboxGroup = (props: FloatingCheckboxGroupProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <FloatingCheckboxGroup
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
  title: 'Floating/FloatingCheckboxGroup',
  component: FloatingCheckboxGroup,
  args: { label: '興味のある分野', options: interestOptions, onValueChange: fn() },
  render: (args) => <ControlledCheckboxGroup {...args} />,
} satisfies Meta<typeof FloatingCheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Selected: Story = {
  args: { value: ['frontend', 'design'] },
};

export const WithDescription: Story = {
  args: { description: '複数選べます' },
};

export const WithError: Story = {
  args: { error: '1 つ以上選択してください' },
};

export const Disabled: Story = {
  args: { value: ['backend'], disabled: true },
};

/** Options that cannot be selected (e.g. full) are grayed out. */
export const WithDisabledOption: Story = {
  args: {
    options: interestOptions.map((option) =>
      option.value === 'infra' ? { ...option, label: 'インフラ（満席）', disabled: true } : option,
    ),
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};

/** Click to check and uncheck. The value keeps the order of the options. */
export const SelectWithMouse: Story = {
  name: '🧪 テスト: マウスで選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    await step('1. 「デザイン」→「フロントエンド」の順にチェックする', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'デザイン' }));
      await userEvent.click(canvas.getByRole('checkbox', { name: 'フロントエンド' }));
    });

    await step('2. 値は選択肢の並び順になる', async () => {
      await expect(args.onValueChange).toHaveBeenLastCalledWith(['frontend', 'design']);
    });

    await step('3. ラベルの文字をクリックしても、チェックを外せる', async () => {
      await userEvent.click(canvas.getByText('デザイン'));
      await expect(canvas.getByRole('checkbox', { name: 'デザイン' })).not.toBeChecked();
      await expect(args.onValueChange).toHaveBeenLastCalledWith(['frontend']);
    });
  },
};

/** Tab moves between the checkboxes, and Space checks them. */
export const SelectWithKeyboard: Story = {
  name: '🧪 テスト: キーボードで選ぶ',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    await step('1. Tab キーで最初のチェックボックスに移動する', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('checkbox', { name: 'フロントエンド' })).toHaveFocus();
    });

    await step('2. Tab キーで次に移動し、Space キーでチェックする', async () => {
      await userEvent.tab();
      await userEvent.keyboard(' ');
      await expect(canvas.getByRole('checkbox', { name: 'バックエンド' })).toBeChecked();
      await expect(args.onValueChange).toHaveBeenLastCalledWith(['backend']);
    });
  },
};

/** The label of the group is read as the name of the group. */
export const GroupName: Story = {
  name: '🧪 テスト: グループの名前',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  args: { required: true, error: '1 つ以上選択してください' },
  play: async ({ canvas, step }) => {
    await step('1. グループの名前はラベル（* は含まない）', async () => {
      await expect(canvas.getByRole('group', { name: '興味のある分野' })).toBeInTheDocument();
    });

    await step('2. エラーメッセージがグループの説明として読まれる', async () => {
      await expect(canvas.getByRole('group')).toHaveAccessibleDescription(
        '1 つ以上選択してください',
      );
    });
  },
};
