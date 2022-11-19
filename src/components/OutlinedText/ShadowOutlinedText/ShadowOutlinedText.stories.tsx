import { ComponentMeta, ComponentStory } from '@storybook/react';

import { ShadowOutlinedText } from './ShadowOutlinedText';

type ShadowOutlinedTextType = typeof ShadowOutlinedText;

export default {
  title: 'components/Text',
  component: ShadowOutlinedText,
} as ComponentMeta<ShadowOutlinedTextType>;

export const ShadowOutlined: ComponentStory<ShadowOutlinedTextType> = (
  args
) => <ShadowOutlinedText {...args} />;

ShadowOutlined.args = { children: 'SCHMOOZE', shadowVariant: 'lg' };
ShadowOutlined.storyName = 'Outlined with Shadow';
