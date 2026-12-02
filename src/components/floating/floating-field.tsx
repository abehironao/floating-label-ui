import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Props shared by every floating component */
export type FloatingCommonProps = {
  label: string;
  /** Error message. When it is set, the field is shown as invalid. */
  error?: string;
  /** Help text under the field. Hidden while an error is shown. */
  description?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

type FloatingFieldProps = Omit<FloatingCommonProps, 'className'> & {
  ids: FloatingFieldIds;
  /** When true, the label moves up to the border (the field has a value, or a popup is open). */
  floated: boolean;
  /** Short text at the right end of the control, such as a unit. */
  suffix?: string;
  /** For textarea: the label starts at the top instead of the middle. */
  multiline?: boolean;
  /**
   * Move the label up while the control has focus. Default: true.
   * Use false for button-type controls (Select, Combobox). They get focus back
   * when the popup closes, so the label would go down and up again after clearing.
   */
  floatOnFocus?: boolean;
  /**
   * The control is a group of buttons, not one input.
   * The label is then a plain text that the group points to with aria-labelledby.
   */
  labelForGroup?: boolean;
  /** Read the message aloud when it changes (for messages that appear after an action). */
  liveMessage?: boolean;
  className?: string;
  children: ReactNode;
};

export type FloatingFieldIds = ReturnType<typeof useFloatingFieldIds>;

/**
 * Creates the ids that connect the label, the control and the messages.
 * Spread `controlProps` onto the focusable element.
 */
export const useFloatingFieldIds = ({
  id,
  error,
  description,
}: {
  id?: string;
  error?: string;
  description?: string;
}) => {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const labelId = `${controlId}-label`;
  const messageId = `${controlId}-message`;
  const hasMessage = Boolean(error || description);

  return {
    controlId,
    labelId,
    messageId,
    controlProps: {
      id: controlId,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': hasMessage ? messageId : undefined,
    },
  };
};

/** Same look as shadcn/ui Input, for button-type controls (Combobox). */
export const fieldControlClassName =
  'h-12 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30';

/**
 * The frame of a floating field: label, suffix and message.
 * The label sits inside the control while it is empty,
 * and moves up to the border when the control is focused or has a value.
 */
export const FloatingField = ({
  ids,
  label,
  floated,
  error,
  description,
  suffix,
  required,
  disabled,
  multiline,
  floatOnFocus = true,
  labelForGroup = false,
  liveMessage,
  className,
  children,
}: FloatingFieldProps) => {
  const LabelTag = labelForGroup ? 'span' : 'label';

  return (
    <div data-slot="floating-field" className={cn('grid w-full gap-1', className)}>
      <div
        className="group relative"
        data-floated={floated}
        data-invalid={Boolean(error)}
        data-disabled={disabled}
      >
        {children}
        <LabelTag
          id={ids.labelId}
          htmlFor={labelForGroup ? undefined : ids.controlId}
          className={cn(
            // Clicks pass through the label to the control under it.
            'pointer-events-none absolute left-2 max-w-[calc(100%-2.5rem)] truncate bg-background px-1 text-sm text-muted-foreground transition-all duration-150',
            multiline ? 'top-3.5' : 'top-1/2 -translate-y-1/2',
            // Move up to the border
            floatOnFocus &&
              'group-focus-within:top-0 group-focus-within:-translate-y-1/2 group-focus-within:text-xs group-focus-within:text-foreground',
            'group-data-[floated=true]:top-0 group-data-[floated=true]:-translate-y-1/2 group-data-[floated=true]:text-xs',
            'group-data-[invalid=true]:text-destructive',
            'group-data-[disabled=true]:opacity-50',
          )}
        >
          {label}
          {required && <RequiredMark />}
        </LabelTag>
        {suffix && (
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground"
          >
            {suffix}
          </span>
        )}
      </div>
      <FieldMessage id={ids.messageId} error={error} description={description} live={liveMessage} />
    </div>
  );
};

/** `*` after the label. Hidden from screen readers, so the name stays "氏名", not "氏名*". */
export const RequiredMark = () => (
  <span aria-hidden className="ml-0.5 text-destructive">
    *
  </span>
);

/** Error message or help text under a field */
export const FieldMessage = ({
  id,
  error,
  description,
  live,
}: {
  id: string;
  error?: string;
  description?: string;
  /** Read the message aloud when it changes */
  live?: boolean;
}) => {
  const message = error ?? description;

  // A live region must stay in the page, so that changes are read.
  if (!message && !live) return null;

  return (
    <p
      id={id}
      aria-live={live ? 'polite' : undefined}
      className={cn(
        'px-3 text-xs whitespace-pre-line empty:hidden',
        error ? 'text-destructive' : 'text-muted-foreground',
      )}
    >
      {message}
    </p>
  );
};
