import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { FloatingInput, type FloatingInputProps } from './floating-input';

/** Keeps the value in state, so the story works like a real app */
const ControlledInput = (props: FloatingInputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <FloatingInput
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
  title: 'Floating/FloatingInput',
  component: FloatingInput,
  args: { label: '氏名', onValueChange: fn() },
  render: (args) => <ControlledInput {...args} />,
} satisfies Meta<typeof FloatingInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
  args: { value: '山田 太郎' },
};

export const WithSuffix: Story = {
  args: { label: '金額', value: '12000', suffix: '円', inputMode: 'numeric' },
};

export const WithDescription: Story = {
  args: { label: 'メールアドレス', type: 'email', description: 'ログインに使います' },
};

export const Required: Story = {
  args: { required: true },
};

export const WithError: Story = {
  args: {
    label: 'メールアドレス',
    value: 'taro@',
    error: 'メールアドレスの形式が正しくありません',
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('メールアドレス');
    // Screen readers read the error together with the field
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription('メールアドレスの形式が正しくありません');
  },
};

export const Disabled: Story = {
  args: { value: '山田 太郎', disabled: true },
};

export const LongLabel: Story = {
  args: { label: 'とても長いラベルとても長いラベルとても長いラベルとても長いラベル' },
};

/** The label moves up when you type, and stays up while there is a value. */
export const Typing: Story = {
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText('氏名');
    const frame = input.closest('[data-floated]');
    await expect(frame).toHaveAttribute('data-floated', 'false');

    await userEvent.type(input, '山田');

    await expect(input).toHaveValue('山田');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('山田');
    await expect(frame).toHaveAttribute('data-floated', 'true');

    await userEvent.clear(input);
    await expect(frame).toHaveAttribute('data-floated', 'false');
  },
};
