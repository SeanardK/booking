import { createTheme, Input, Notification, Paper, type MantineColorsTuple } from '@mantine/core';

const teal: MantineColorsTuple = [
  '#e3faf6',
  '#c4f1e9',
  '#a2e7dc',
  '#80ddcf',
  '#5ccfbc',
  '#46b8a5',
  '#379c8b',
  '#2b7a6d',
  '#1f5b51',
  '#133c35',
];

const dark: MantineColorsTuple = [
  '#e8eef0',
  '#c5d0d4',
  '#98a6ac',
  '#7d8b91',
  '#2a3034',
  '#5a656b',
  '#171b1e',
  '#101315',
  '#0c0f10',
  '#08090a',
];

const red: MantineColorsTuple = [
  '#fdeceb',
  '#f9d5d2',
  '#f5bcb7',
  '#f1a29b',
  '#ee8f86',
  '#e9766c',
  '#d95d52',
  '#b84a41',
  '#933a33',
  '#6d2b26',
];

const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';

export const theme = createTheme({
  primaryColor: 'teal',
  primaryShade: 4,
  colors: { teal, dark, red },
  defaultRadius: 'md',
  radius: { xs: '4px', sm: '6px', md: '8px', lg: '10px', xl: '12px' },
  fontFamily: FONT,
  headings: { fontFamily: FONT, fontWeight: '700' },
  autoContrast: true,
  luminanceThreshold: 0.3,
  focusRing: 'always',
  components: {
    Notification: Notification.extend({ defaultProps: { closeButtonProps: { 'aria-label': 'Close notification' } } }),
    Paper: Paper.extend({ styles: { root: { backgroundColor: 'var(--mantine-color-dark-6)' } } }),
    Input: Input.extend({
      styles: {
        input: {
          backgroundColor: 'var(--mantine-color-dark-7)',
          borderColor: 'var(--mantine-color-dark-5)',
        },
      },
    }),
  },
});
