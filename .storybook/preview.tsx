import type { Preview } from '@storybook/react-vite';
import CssBaseline from '@mui/material/CssBaseline';

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <>
        <CssBaseline />
        <Story />
      </>
    ),
  ],
};

export default preview;
