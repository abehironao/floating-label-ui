import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { useState } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  FloatingField,
  fieldControlClassName,
  useFloatingFieldIds,
  type FloatingCommonProps,
} from './floating-field';
import type { FloatingOption } from './types';

export type FloatingComboboxProps = FloatingCommonProps & {
  id?: string;
  options: readonly FloatingOption[];
  value?: string;
  /** Called with `undefined` when the selected option is clicked again (clear). */
  onValueChange?: (value: string | undefined) => void;
  searchPlaceholder?: string;
  emptyText?: string;
};

/** Select box with search and a floating label. Use it when there are many options. */
export const FloatingCombobox = ({
  id,
  label,
  error,
  description,
  required,
  disabled,
  className,
  options,
  value,
  onValueChange,
  searchPlaceholder = '検索',
  emptyText = '見つかりません',
}: FloatingComboboxProps) => {
  const [open, setOpen] = useState(false);
  const ids = useFloatingFieldIds({ id, error, description });
  const selected = options.find((option) => option.value === value);
  const listId = `${ids.controlId}-list`;

  const select = (optionValue: string) => {
    onValueChange?.(optionValue === value ? undefined : optionValue);
    setOpen(false);
  };

  return (
    <FloatingField
      ids={ids}
      label={label}
      // The popup is rendered outside this field (portal), so we use `open` instead of focus.
      floated={Boolean(selected) || open}
      floatOnFocus={false}
      error={error}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            {...ids.controlProps}
            type="button"
            role="combobox"
            aria-labelledby={ids.labelId}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-required={required}
            disabled={disabled}
            className={cn(
              fieldControlClassName,
              'flex items-center justify-between gap-2 text-left',
            )}
          >
            <span className="truncate">{selected?.label}</span>
            <ChevronsUpDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          aria-labelledby={ids.labelId}
          className="w-(--radix-popover-trigger-width) p-0"
          align="start"
        >
          <Command>
            <CommandInput placeholder={searchPlaceholder} aria-label={`${label}を検索`} />
            <CommandList id={listId} aria-labelledby={ids.labelId}>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    // cmdk searches by value and keywords
                    value={option.value}
                    keywords={[option.label]}
                    disabled={option.disabled}
                    onSelect={select}
                  >
                    {option.label}
                    <CheckIcon
                      aria-hidden
                      className={cn(
                        'ml-auto',
                        option.value === value ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </FloatingField>
  );
};
