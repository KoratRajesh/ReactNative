import { ComponentMeta, ComponentStory } from '@storybook/react';

import { Divider } from './Divider';

type DividerType = typeof Divider;

export default {
  title: 'components/Divider',
  component: Divider,
} as ComponentMeta<DividerType>;

export const Default: ComponentStory<DividerType> = () => <Divider />;
Default.storyName = 'Divider';
