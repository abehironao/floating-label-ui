import {
  Controls,
  Description,
  Primary,
  Stories,
  Subtitle,
  Title,
} from '@storybook/addon-docs/blocks';
import type { Preview } from '@storybook/react-vite';
import '../src/styles/globals.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    docs: {
      // Same as the default Docs page, but the first story is not shown again under "Stories".
      // Pages with only one story (Overview, forms, tables) showed it twice.
      page: () => (
        <>
          <Title />
          <Subtitle />
          <Description />
          <Primary />
          <Controls />
          <Stories includePrimary={false} />
        </>
      ),
    },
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
            '*',
          ],
          'Form',
          'Filter',
        ],
      },
    },
  },
  decorators: [
    // Fields are narrow like in a real form. Set `parameters.wide` for wide stories (tables).
    (Story, { parameters }) => (
      <div className={parameters.wide ? undefined : 'max-w-lg'}>
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
};

export default preview;
