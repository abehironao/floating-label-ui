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
  args: { required: true, error: '都道府県を選択してください' },
};

export const Disabled: Story = {
  args: { value: 'tokyo', disabled: true },
};

export const SelectWithMouse: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: '都道府県' });

    await userEvent.click(trigger);
    // The list is rendered in a portal, outside the story canvas
    await userEvent.click(await screen.findByRole('option', { name: '大阪府' }));

    await waitForListToClose();
    await expect(args.onValueChange).toHaveBeenCalledWith('osaka');
    await expect(trigger).toHaveTextContent('大阪府');
  },
};

export const SelectWithKeyboard: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: '都道府県' });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown}{Enter}');

    await waitForListToClose();
    await expect(args.onValueChange).toHaveBeenCalledWith('tokyo');
    await expect(trigger).toHaveTextContent('東京都');
  },
};
