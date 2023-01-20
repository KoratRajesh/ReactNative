import { ComponentMeta, ComponentStory } from '@storybook/react';
import { View } from 'react-native';

import { ProgressBar } from './ProgressBar';

type ProgressBarType = typeof ProgressBar;

// Heading for the story.
export default {
  title: 'components/Progress Bar',
  component: ProgressBar,
} as ComponentMeta<ProgressBarType>;

export const Default: ComponentStory<ProgressBarType> = (args) => (
  <View style={{ width: 300 }}>
    <ProgressBar {...args} />
  </View>
);

Default.storyName = 'Progress Bar';
Default.args = {
  color: '#947bd3',
  progress: 30,
};

Default.argTypes = {
  color: {
    name: 'Progress Bar Color',
    control: 'color',
  },
  progress: {
    name: 'Progress Value (0 - 100)',
    control: 'number',
  },
};
