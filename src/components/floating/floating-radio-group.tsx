import { useRef, type Ref } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFloatingFieldIds, type FloatingCommonProps } from './floating-field';
import {
  FloatingGroupField,
  groupOptionsClassName,
  OptionLabel,
  type GroupOrientation,
} from './floating-group-field';
import { isLeaving, useFocusHandle, type FloatingFocusHandle } from './focus';
import type { FloatingOption } from './types';

export type FloatingRadioGroupProps = FloatingCommonProps & {
  id?: string;
  /** Used when the radio buttons are inside a native form */
  name?: string;
  options: readonly FloatingOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  orientation?: GroupOrientation;
  /** Called when focus leaves the group */
  onBlur?: () => void;
  /** `focus()` moves to the selected option, or to the first option */
  ref?: Ref<FloatingFocusHandle>;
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
  onBlur,
  ref,
}: FloatingRadioGroupProps) => {
  const ids = useFloatingFieldIds({ id, error, description });
  const groupRef = useRef<HTMLDivElement>(null);
  useFocusHandle(ref, groupRef, [
    '[role="radio"][data-state="checked"]:not(:disabled)',
    '[role="radio"]:not(:disabled)',
  ]);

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
        ref={groupRef}
        onBlur={(event) => {
          if (isLeaving(event)) onBlur?.();
        }}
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
