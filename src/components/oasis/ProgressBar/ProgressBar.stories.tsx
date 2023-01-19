import { ComponentMeta, ComponentStory } from '@storybook/react';
import { View } from 'react-native';

import { ProgressBar } from './ProgressBar';

type ProgressBarType = typeof ProgressBar;

// Heading for the story.
export default {
  title: 'components/Progress Bar',
  component: ProgressBar,
} as ComponentMeta<ProgressBarType>;

// Specific component/sub-stories displayed under the story.
export const Story: ComponentStory<ProgressBarType> = (args) => (
  <View style={{ width: '60%' }}>
    <ProgressBar {...args} />
  </View>
);

Story.storyName = 'Default';

Story.args = {
  color: '#947bd3',
  progress: 30,
};

Story.argTypes = {
  color: {
    name: 'Progress Bar Color',
    control: 'color',
  },
  progress: {
    name: 'Progress Value (0 - 100)',
    control: 'number',
  },
};
