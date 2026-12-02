import { useController, type FieldValues } from 'react-hook-form';
import {
  FloatingTextarea,
  type FloatingTextareaProps,
} from '@/components/floating/floating-textarea';
import type { FormFieldProps } from './types';

export type FormFloatingTextareaProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> = Omit<FloatingTextareaProps, 'value' | 'onValueChange' | 'onBlur' | 'error' | 'ref' | 'name'> &
  FormFieldProps<TFieldValues, TContext, TTransformed, string | undefined>;

/** FloatingTextarea connected to react-hook-form. The error comes from the form. */
export const FormFloatingTextarea = <TFieldValues extends FieldValues, TContext, TTransformed>({
  control,
  name,
  ...props
}: FormFloatingTextareaProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  return (
    <FloatingTextarea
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
