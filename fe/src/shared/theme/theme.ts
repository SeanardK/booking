import { createTheme, type MantineColorsTuple } from '@mantine/core';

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

export const theme = createTheme({
  primaryColor: 'teal',
  primaryShade: 4,
  colors: { teal },
  defaultRadius: 'md',
  radius: { xs: '4px', sm: '6px', md: '8px', lg: '10px', xl: '12px' },
  fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
  headings: { fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontWeight: '700' },
  black: '#101315',
  white: '#e8eef0',
  autoContrast: true,
  luminanceThreshold: 0.4,
  focusRing: 'always',
});
