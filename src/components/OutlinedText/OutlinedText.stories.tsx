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

Outlined.args = {
  children: 'SCHMOOZE',
  family: 'GTMaru',
  outlineThickness: 2,
  outlineColor: 'black',
  style: {
    color: 'white',
    fontSize: 30,
    letterSpacing: 1,
  },
  weight: 'Medium',
};
