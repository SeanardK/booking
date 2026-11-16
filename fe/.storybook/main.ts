import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  viteFinal: (base) => ({
    ...base,
    resolve: {
      ...base.resolve,
      alias: { ...base.resolve?.alias, '@': fileURLToPath(new URL('../src', import.meta.url)) },
    },
  }),
};

export default config;
