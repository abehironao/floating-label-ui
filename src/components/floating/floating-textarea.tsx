import type { ComponentProps } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { FloatingField, useFloatingFieldIds, type FloatingCommonProps } from './floating-field';

export type FloatingTextareaProps = FloatingCommonProps &
  Omit<
    ComponentProps<'textarea'>,
    'value' | 'onChange' | 'placeholder' | keyof FloatingCommonProps
  > & {
    value?: string;
    onValueChange?: (value: string) => void;
  };

/** Multi-line text input with a floating label. The height grows with the text. */
export const FloatingTextarea = ({
  id,
  label,
  error,
  description,
  required,
  disabled,
  className,
  value,
  onValueChange,
  ...textareaProps
}: FloatingTextareaProps) => {
  const ids = useFloatingFieldIds({ id, error, description });

  return (
    <FloatingField
      ids={ids}
      label={label}
      floated={Boolean(value)}
      error={error}
      description={description}
      required={required}
      disabled={disabled}
      multiline
      className={className}
    >
      <Textarea
        {...textareaProps}
        {...ids.controlProps}
        value={value ?? ''}
        onChange={(e) => onValueChange?.(e.target.value)}
        required={required}
        disabled={disabled}
        className="min-h-24 px-3 pt-3.5"
      />
    </FloatingField>
  );
};
