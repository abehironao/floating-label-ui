import { useController, type FieldValues } from 'react-hook-form';
import {
  FloatingCheckboxGroup,
  type FloatingCheckboxGroupProps,
} from '@/components/floating/floating-checkbox-group';
import type { FormFieldProps } from './types';

export type FormFloatingCheckboxGroupProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> = Omit<
  FloatingCheckboxGroupProps,
  'value' | 'onValueChange' | 'onBlur' | 'error' | 'ref' | 'name'
> &
  FormFieldProps<TFieldValues, TContext, TTransformed, readonly string[] | undefined>;

/** FloatingCheckboxGroup connected to react-hook-form. The error comes from the form. */
export const FormFloatingCheckboxGroup = <
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
>({
  control,
  name,
  ...props
}: FormFloatingCheckboxGroupProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  return (
    <FloatingCheckboxGroup
      {...props}
      ref={ref}
      name={name}
      value={value}
      onValueChange={onChange}
      onBlur={onBlur}
      error={fieldState.error?.message}
    />
  );
};
