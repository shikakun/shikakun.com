import '@shikakun/design-tokens/css';
import type { Preview } from '@storybook/react';

const preview: Preview = {
  parameters: {
    a11y: {
      test: 'error',
      config: {
        rules: [
          {
            id: 'aria-hidden-focus',
            selector: '[aria-hidden="true"]:not([data-base-ui-focus-guard])',
          },
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /date$/i,
      },
    },
  },
};

export default preview;
