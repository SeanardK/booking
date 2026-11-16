import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  viteFinal: (base) => ({
    ...base,
    resolve: {
      ...base.resolve,
      alias: {
        ...base.resolve?.alias,
        '@': path('../src'),
        'next/link': path('./stubs/next-link.tsx'),
        'next/navigation': path('./stubs/next-navigation.ts'),
      },
    },
  }),
};

export default config;
