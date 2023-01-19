import { ComponentMeta, ComponentStory } from '@storybook/react';

import { OutlinedText } from './OutlinedText';

type OutlinedTextType = typeof OutlinedText;

export default {
  title: 'components/Text',
  component: OutlinedText,
} as ComponentMeta<OutlinedTextType>;

const Template: ComponentStory<OutlinedTextType> = (args) => (
  <OutlinedText {...args} />
);

export const Outlined = Template.bind({});
Outlined.args = { children: 'SCHMOOZE' };

export const ShadowOutlined = Template.bind({});
ShadowOutlined.args = { children: 'SCHMOOZE', shadowVariant: 'lg' };
ShadowOutlined.storyName = 'Outlined with Shadow';
