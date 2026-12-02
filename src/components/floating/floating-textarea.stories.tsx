import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { FloatingTextarea, type FloatingTextareaProps } from './floating-textarea';

const ControlledTextarea = (props: FloatingTextareaProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <FloatingTextarea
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
  title: 'Floating/FloatingTextarea',
  component: FloatingTextarea,
  args: { label: '備考', onValueChange: fn() },
  render: (args) => <ControlledTextarea {...args} />,
} satisfies Meta<typeof FloatingTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

/** The height grows with the text */
export const LongText: Story = {
  args: {
    value:
      '当日は 10 分前までに受付をお願いします。\n駐車場はありませんので、公共交通機関をご利用ください。\n資料は会場で配布します。\n質問は事前にフォームから送ってください。',
  },
};

export const WithError: Story = {
  args: { value: 'あ', error: '10 文字以上で入力してください' },
};

export const Disabled: Story = {
  args: { value: '編集できません', disabled: true },
};

/** Line breaks are kept in the value. */
export const Typing: Story = {
  name: '🧪 テスト: 改行して入力する',
  // Test scenario: hidden on the Docs page.
  // Open it in the sidebar: the Interactions panel shows each step.
  tags: ['!autodocs'],
  play: async ({ args, canvas, step }) => {
    const textarea = canvas.getByLabelText('備考');

    await step('1. Enter で改行しながら 2 行入力する', async () => {
      await userEvent.type(textarea, '1 行目{enter}2 行目');
    });

    await step('2. 改行がそのまま値に入っている', async () => {
      await expect(textarea).toHaveValue('1 行目\n2 行目');
      await expect(args.onValueChange).toHaveBeenLastCalledWith('1 行目\n2 行目');
    });
  },
};
