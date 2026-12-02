import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import {
  FieldMessage,
  RequiredMark,
  type FloatingCommonProps,
  type FloatingFieldIds,
} from './floating-field';

type FloatingGroupFieldProps = Omit<FloatingCommonProps, 'className'> & {
  ids: FloatingFieldIds;
  /** Read the message aloud when it changes (for messages that appear after an action). */
  liveMessage?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * The frame for a group of options (checkboxes, radio buttons).
 * Uses <fieldset> and <legend>, so screen readers read the label as the name of the group.
 * The options are always visible, so the label always sits on the border.
 */
export const FloatingGroupField = ({
  ids,
  label,
  error,
  description,
  required,
  disabled,
  liveMessage,
  className,
  children,
}: FloatingGroupFieldProps) => {
  const hasMessage = Boolean(error || description);

  return (
    <div data-slot="floating-group-field" className={cn('grid w-full gap-1', className)}>
      <fieldset
        aria-describedby={hasMessage ? ids.messageId : undefined}
        disabled={disabled}
        data-invalid={Boolean(error)}
        className={cn(
          'group min-h-12 min-w-0 rounded-lg border border-input px-3 pt-0.5 pb-3 transition-colors',
          'focus-within:border-ring',
          'data-[invalid=true]:border-destructive data-[invalid=true]:ring-3 data-[invalid=true]:ring-destructive/20',
          'disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30',
        )}
      >
        <legend
          id={ids.labelId}
          className={cn(
            '-ml-1 max-w-[calc(100%-1rem)] truncate px-1 text-xs text-muted-foreground transition-colors',
            'group-focus-within:text-foreground',
            // bg-background hides the error ring behind the label, like the other fields
            'group-data-[invalid=true]:bg-background group-data-[invalid=true]:text-destructive',
          )}
        >
          {label}
          {required && <RequiredMark />}
        </legend>
        {children}
      </fieldset>
      <FieldMessage id={ids.messageId} error={error} description={description} live={liveMessage} />
    </div>
  );
};

/** Layout of the options */
export type GroupOrientation = 'horizontal' | 'vertical';

export const groupOptionsClassName = (orientation: GroupOrientation) =>
  cn('flex gap-x-5 gap-y-2.5 pt-1', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap');

/** Label next to a checkbox or radio button. Clicking it changes the option. */
export const OptionLabel = ({ htmlFor, children }: { htmlFor: string; children: ReactNode }) => (
  <label
    htmlFor={htmlFor}
    className="cursor-pointer text-sm peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
  >
    {children}
  </label>
);
