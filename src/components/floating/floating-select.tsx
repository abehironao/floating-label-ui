import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FloatingField, useFloatingFieldIds, type FloatingCommonProps } from './floating-field';
import type { FloatingOption } from './types';

export type FloatingSelectProps = FloatingCommonProps & {
  id?: string;
  /** Used when the select is inside a native form */
  name?: string;
  options: readonly FloatingOption[];
  value?: string;
  onValueChange?: (value: string) => void;
};

/** Select box with a floating label. Use it when there are only a few options. */
export const FloatingSelect = ({
  id,
  name,
  label,
  error,
  description,
  required,
  disabled,
  className,
  options,
  value,
  onValueChange,
}: FloatingSelectProps) => {
  const ids = useFloatingFieldIds({ id, error, description });

  return (
    <FloatingField
      ids={ids}
      label={label}
      floated={Boolean(value)}
      floatOnFocus={false}
      error={error}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
    >
      <Select
        name={name}
        // '' shows nothing selected (Radix shows the placeholder state)
        value={value ?? ''}
        onValueChange={onValueChange}
        required={required}
        disabled={disabled}
      >
        <SelectTrigger
          {...ids.controlProps}
          aria-labelledby={ids.labelId}
          className="h-12 w-full px-3 data-[size=default]:h-12"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" aria-labelledby={ids.labelId}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FloatingField>
  );
};
