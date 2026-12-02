import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent } from 'storybook/test';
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
  args: { required: true, error: '担当者を選択してください' },
};

export const Disabled: Story = {
  args: { value: 'tanaka', disabled: true },
};

/** Type part of the name to narrow the list, then select it. */
export const SearchAndSelect: Story = {
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: '担当者' });

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.type(await screen.findByPlaceholderText('検索'), '田中');

    await expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.click(screen.getByRole('option', { name: '田中 健太' }));

    await expect(args.onValueChange).toHaveBeenCalledWith('tanaka');
    await expect(trigger).toHaveTextContent('田中 健太');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Selecting the same option again clears the value. */
export const ClearBySelectingAgain: Story = {
  args: { value: 'tanaka' },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: '担当者' });

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: '田中 健太' }));

    await expect(args.onValueChange).toHaveBeenCalledWith(undefined);
    await expect(trigger).toHaveTextContent('');
  },
};

export const NoResults: Story = {
  parameters: {
    a11y: {
      config: {
        // cmdk keeps an empty listbox when nothing matches. This is a known cmdk behavior.
        rules: [{ id: 'aria-required-children', enabled: false }],
      },
    },
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: '担当者' }));
    await userEvent.type(await screen.findByPlaceholderText('検索'), 'zzz');

    await expect(await screen.findByText('見つかりません')).toBeVisible();
  },
};
