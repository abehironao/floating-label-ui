import { useController, type FieldValues } from 'react-hook-form';
import {
  FloatingRadioGroup,
  type FloatingRadioGroupProps,
} from '@/components/floating/floating-radio-group';
import type { FormFieldProps } from './types';

export type FormFloatingRadioGroupProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> = Omit<FloatingRadioGroupProps, 'value' | 'onValueChange' | 'onBlur' | 'error' | 'ref' | 'name'> &
  FormFieldProps<TFieldValues, TContext, TTransformed, string | undefined>;

/** FloatingRadioGroup connected to react-hook-form. The error comes from the form. */
export const FormFloatingRadioGroup = <TFieldValues extends FieldValues, TContext, TTransformed>({
  control,
  name,
  ...props
}: FormFloatingRadioGroupProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  return (
    <FloatingRadioGroup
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
