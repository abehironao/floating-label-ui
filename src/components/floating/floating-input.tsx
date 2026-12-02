import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { FloatingField, useFloatingFieldIds, type FloatingCommonProps } from './floating-field';

export type FloatingInputProps = FloatingCommonProps &
  Omit<
    ComponentProps<'input'>,
    'value' | 'onChange' | 'placeholder' | keyof FloatingCommonProps
  > & {
    value?: string;
    onValueChange?: (value: string) => void;
    /** Short text at the right end, such as a unit (e.g. "円") */
    suffix?: string;
  };

/** Text input with a floating label. */
export const FloatingInput = ({
  id,
  label,
  error,
  description,
  required,
  disabled,
  className,
  value,
  onValueChange,
  suffix,
  ...inputProps
}: FloatingInputProps) => {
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
      suffix={suffix}
      className={className}
    >
      <Input
        {...inputProps}
        {...ids.controlProps}
        value={value ?? ''}
        onChange={(e) => onValueChange?.(e.target.value)}
        required={required}
        disabled={disabled}
        className={cn('h-12 px-3', suffix && 'pr-10')}
      />
    </FloatingField>
  );
};
