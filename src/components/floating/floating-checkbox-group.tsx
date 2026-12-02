import { useRef, type Ref } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { useFloatingFieldIds, type FloatingCommonProps } from './floating-field';
import {
  FloatingGroupField,
  groupOptionsClassName,
  OptionLabel,
  type GroupOrientation,
} from './floating-group-field';
import { isLeaving, useFocusHandle, type FloatingFocusHandle } from './focus';
import type { FloatingOption } from './types';

export type FloatingCheckboxGroupProps = FloatingCommonProps & {
  id?: string;
  /** Used when the checkboxes are inside a native form */
  name?: string;
  options: readonly FloatingOption[];
  /** Selected values */
  value?: readonly string[];
  /** Called with the selected values, in the same order as `options` */
  onValueChange?: (value: string[]) => void;
  orientation?: GroupOrientation;
  /** Called when focus leaves the group */
  onBlur?: () => void;
  /** `focus()` moves to the first option */
  ref?: Ref<FloatingFocusHandle>;
};

/** Checkboxes with a label on the border. Use it to select several options. */
export const FloatingCheckboxGroup = ({
  id,
  name,
  label,
  error,
  description,
  required,
  disabled,
  className,
  options,
  value = [],
  onValueChange,
  orientation = 'horizontal',
  onBlur,
  ref,
}: FloatingCheckboxGroupProps) => {
  const ids = useFloatingFieldIds({ id, error, description });
  const groupRef = useRef<HTMLDivElement>(null);
  useFocusHandle(ref, groupRef, ['[role="checkbox"]:not(:disabled)']);

  const toggle = (optionValue: string, checked: boolean) => {
    const next = options
      .map((option) => option.value)
      .filter((v) => (v === optionValue ? checked : value.includes(v)));
    onValueChange?.(next);
  };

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
      <div
        ref={groupRef}
        onBlur={(event) => {
          if (isLeaving(event)) onBlur?.();
        }}
        className={groupOptionsClassName(orientation)}
      >
        {options.map((option) => {
          const optionId = `${ids.controlId}-${option.value}`;
          return (
            <div key={option.value} className="flex items-center gap-2">
              <Checkbox
                id={optionId}
                name={name}
                value={option.value}
                checked={value.includes(option.value)}
                onCheckedChange={(checked) => toggle(option.value, checked === true)}
                disabled={disabled || option.disabled}
                aria-invalid={error ? true : undefined}
              />
              <OptionLabel htmlFor={optionId}>{option.label}</OptionLabel>
            </div>
          );
        })}
      </div>
    </FloatingGroupField>
  );
};
