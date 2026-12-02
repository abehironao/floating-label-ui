import type { Control, FieldPathByValue, FieldValues } from 'react-hook-form';

/**
 * Props that every form wrapper adds: the form and the field name.
 * `name` accepts only fields whose value type fits the component,
 * e.g. FormFloatingCheckboxGroup accepts only string[] fields.
 */
export type FormFieldProps<TFieldValues extends FieldValues, TContext, TTransformed, TValue> = {
  control: Control<TFieldValues, TContext, TTransformed>;
  name: FieldPathByValue<TFieldValues, TValue>;
};
