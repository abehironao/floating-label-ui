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
        order: ['はじめに', 'Floating', ['Overview', '*']],
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
};

export default preview;
