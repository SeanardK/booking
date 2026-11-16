import type { Meta, StoryObj } from '@storybook/react-vite';
import { Brand } from './Brand';

const meta: Meta<typeof Brand> = { title: 'Components/Brand', component: Brand, parameters: { layout: 'centered' } };

export default meta;

export const Default: StoryObj<typeof Brand> = {};
