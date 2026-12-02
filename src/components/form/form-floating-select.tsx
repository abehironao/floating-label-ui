import { useController, type FieldValues } from 'react-hook-form';
import { FloatingSelect, type FloatingSelectProps } from '@/components/floating/floating-select';
import type { FormFieldProps } from './types';

export type FormFloatingSelectProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> = Omit<FloatingSelectProps, 'value' | 'onValueChange' | 'onBlur' | 'error' | 'ref' | 'name'> &
  FormFieldProps<TFieldValues, TContext, TTransformed, string | undefined>;

/** FloatingSelect connected to react-hook-form. The error comes from the form. */
export const FormFloatingSelect = <TFieldValues extends FieldValues, TContext, TTransformed>({
  control,
  name,
  ...props
}: FormFloatingSelectProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  return (
    <FloatingSelect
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
