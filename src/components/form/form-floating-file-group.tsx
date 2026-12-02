import { useController, type FieldValues } from 'react-hook-form';
import {
  FloatingFileGroup,
  type FloatingFileGroupProps,
  type FloatingFileItem,
} from '@/components/floating/floating-file-group';
import type { FormFieldProps } from './types';

export type FormFloatingFileGroupProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> = Omit<FloatingFileGroupProps, 'files' | 'onUpload' | 'onDelete' | 'onBlur' | 'error' | 'ref'> &
  FormFieldProps<TFieldValues, TContext, TTransformed, readonly FloatingFileItem[] | undefined> & {
    /** Sends the file (e.g. to S3) and returns the uploaded file. It is then added to the field. */
    onUpload: (file: File) => Promise<FloatingFileItem>;
    /** Called before the file is removed from the field, e.g. to delete it on the server */
    onDelete?: (file: FloatingFileItem) => Promise<void> | void;
  };

/** FloatingFileGroup connected to react-hook-form. The value is the list of uploaded files. */
export const FormFloatingFileGroup = <TFieldValues extends FieldValues, TContext, TTransformed>({
  control,
  name,
  onUpload,
  onDelete,
  ...props
}: FormFloatingFileGroupProps<TFieldValues, TContext, TTransformed>) => {
  // Destructure, so the React Compiler lint does not treat `field` as a ref
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  const files: readonly FloatingFileItem[] = value ?? [];

  return (
    <FloatingFileGroup
      {...props}
      ref={ref}
      files={files}
      onUpload={async (file) => {
        const uploaded = await onUpload(file);
        onChange([...files, uploaded]);
      }}
      onDelete={async (deleted) => {
        await onDelete?.(deleted);
        onChange(files.filter((file) => file.id !== deleted.id));
      }}
      onBlur={onBlur}
      error={fieldState.error?.message}
    />
  );
};
