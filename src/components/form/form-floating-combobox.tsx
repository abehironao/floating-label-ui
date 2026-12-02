import { useController, type FieldValues } from 'react-hook-form';
import {
  FloatingCombobox,
  type FloatingComboboxProps,
} from '@/components/floating/floating-combobox';
import type { FormFieldProps } from './types';

export type FormFloatingComboboxProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> = Omit<FloatingComboboxProps, 'value' | 'onValueChange' | 'onBlur' | 'error' | 'ref'> &
  FormFieldProps<TFieldValues, TContext, TTransformed, string | undefined>;

/** FloatingCombobox connected to react-hook-form. The error comes from the form. */
export const FormFloatingCombobox = <TFieldValues extends FieldValues, TContext, TTransformed>({
  control,
  name,
  ...props
}: FormFloatingComboboxProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  return (
    <FloatingCombobox
      {...props}
      ref={ref}
      value={value}
      onValueChange={onChange}
      onBlur={onBlur}
      error={fieldState.error?.message}
    />
  );
};
