import { ComponentMeta, ComponentStory } from '@storybook/react';

import { StyledText } from './StyledText';
import { Stack } from '../Stack';

type StyledTextType = typeof StyledText;

export default {
  title: 'Components/Text',
  component: StyledText,
} as ComponentMeta<StyledTextType>;

export const Normal: ComponentStory<StyledTextType> = (args) => (
  <Stack gap={16}>
    <StyledText variant="h1-pro" {...args} />
    <StyledText variant="h1" {...args} />
    <StyledText variant="h2-pro" {...args} />
    <StyledText variant="h2" {...args} />
    <StyledText variant="h3-pro" {...args} />
    <StyledText variant="h3" {...args} />
    <StyledText variant="h4" {...args} />
    <StyledText variant="b1-m" {...args} />
    <StyledText variant="b1" {...args} />
    <StyledText variant="b2-m" {...args} />
    <StyledText variant="b2" {...args} />
    <StyledText variant="c1-m" {...args} />
    <StyledText variant="c1" {...args} />
  </Stack>
);

Normal.args = { children: 'Hello!' };
