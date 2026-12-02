import { useImperativeHandle, type FocusEvent, type Ref, type RefObject } from 'react';

/**
 * What a group-type field (radio, checkbox, file) gives to `ref`.
 * Form libraries call `focus()` to move to the first field with an error.
 */
export type FloatingFocusHandle = { focus: () => void };

/**
 * `focus()` moves to the first element inside the container that matches a selector.
 * The selectors are tried in order, e.g. the checked radio first, then the first radio.
 */
export const useFocusHandle = (
  ref: Ref<FloatingFocusHandle> | undefined,
  containerRef: RefObject<HTMLElement | null>,
  selectors: readonly string[],
) => {
  useImperativeHandle(ref, () => ({
    focus: () => {
      for (const selector of selectors) {
        const element = containerRef.current?.querySelector<HTMLElement>(selector);
        if (element) {
          element.focus();
          return;
        }
      }
    },
  }));
};

/**
 * True when focus really leaves the field in an onBlur event. False when:
 * - focus moves to another element inside the field (e.g. the next checkbox)
 * - the whole window loses focus (e.g. the file dialog of the OS opens)
 *
 * Fields with a popup or dialog also check their own "open" ref,
 * because focus moves into the popup before React renders the new state.
 */
export const isLeaving = (event: FocusEvent<HTMLElement>) =>
  !event.currentTarget.contains(event.relatedTarget) && document.hasFocus();
