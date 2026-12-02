import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFloatingFieldIds, type FloatingCommonProps } from './floating-field';
import {
  FloatingGroupField,
  groupOptionsClassName,
  OptionLabel,
  type GroupOrientation,
} from './floating-group-field';
import type { FloatingOption } from './types';

export type FloatingRadioGroupProps = FloatingCommonProps & {
  id?: string;
  /** Used when the radio buttons are inside a native form */
  name?: string;
  options: readonly FloatingOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  orientation?: GroupOrientation;
};

/** Radio buttons with a label on the border. Use it to select one option from a few. */
export const FloatingRadioGroup = ({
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
  orientation = 'horizontal',
}: FloatingRadioGroupProps) => {
  const ids = useFloatingFieldIds({ id, error, description });

  return (
    <FloatingGroupField
      ids={ids}
      label={label}
      error={error}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
    >
      <RadioGroup
        name={name}
        // '' means nothing is selected
        value={value ?? ''}
        onValueChange={onValueChange}
        required={required}
        disabled={disabled}
        orientation={orientation}
        aria-labelledby={ids.labelId}
        aria-invalid={error ? true : undefined}
        className={groupOptionsClassName(orientation)}
      >
        {options.map((option) => {
          const optionId = `${ids.controlId}-${option.value}`;
          return (
            <div key={option.value} className="flex items-center gap-2">
              <RadioGroupItem id={optionId} value={option.value} disabled={option.disabled} />
              <OptionLabel htmlFor={optionId}>{option.label}</OptionLabel>
            </div>
          );
        })}
      </RadioGroup>
    </FloatingGroupField>
  );
};
