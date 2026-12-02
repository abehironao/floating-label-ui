import type { Preview } from '@storybook/react-vite';
import '../src/styles/globals.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    // Fail the test when an accessibility problem is found
    a11y: { test: 'error' },
    options: {
      storySort: {
        // Text inputs -> selects -> groups. Not alphabetical.
        order: [
          'はじめに',
          'Floating',
          [
            'Overview',
            'FloatingInput',
            'FloatingTextarea',
            'FloatingSelect',
            'FloatingCombobox',
            'FloatingRadioGroup',
            'FloatingCheckboxGroup',
            'FloatingFileGroup',
            'FloatingFileIcons',
            '*',
          ],
        ],
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="max-w-lg">
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
};

export default preview;
