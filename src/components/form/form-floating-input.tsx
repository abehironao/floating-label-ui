import { useController, type FieldValues } from 'react-hook-form';
import { FloatingInput, type FloatingInputProps } from '@/components/floating/floating-input';
import type { FormFieldProps } from './types';

export type FormFloatingInputProps<TFieldValues extends FieldValues, TContext, TTransformed> = Omit<
  FloatingInputProps,
  'value' | 'onValueChange' | 'onBlur' | 'error' | 'ref' | 'name'
> &
  FormFieldProps<TFieldValues, TContext, TTransformed, string | undefined>;

/** FloatingInput connected to react-hook-form. The error comes from the form. */
export const FormFloatingInput = <TFieldValues extends FieldValues, TContext, TTransformed>({
  control,
  name,
  ...props
}: FormFloatingInputProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  return (
    <FloatingInput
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
