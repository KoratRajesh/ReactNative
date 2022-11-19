import { ComponentMeta, ComponentStory } from '@storybook/react';

import { OutlinedText } from './OutlinedText';

type OutlinedTextType = typeof OutlinedText;

export default {
  title: 'components/Text',
  component: OutlinedText,
} as ComponentMeta<OutlinedTextType>;

export const Outlined: ComponentStory<OutlinedTextType> = (args) => (
  <OutlinedText {...args} />
);

Outlined.args = { children: 'SCHMOOZE' };
