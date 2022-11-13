import { ComponentMeta, ComponentStory } from '@storybook/react';
import { Text, View } from 'react-native';

import { ScreenFrame } from './ScreenFrame';

const DEFAULT_BACKGROUND =
  'https://res.cloudinary.com/schmooze/image/upload/c_scale,q_100,w_200/v1643375695/app-collection/background.webp';

type ScreenFrameType = typeof ScreenFrame;

// Heading for the story.
export default {
  title: 'components/Containers',
  component: ScreenFrame,
} as ComponentMeta<ScreenFrameType>;

// Specific component/sub-stories displayed under the story.
export const Frame: ComponentStory<ScreenFrameType> = ({
  children,
  ...args
}) => (
  <View style={{ minHeight: '90vh', margin: 0 }}>
    <ScreenFrame {...args}>
      <Text style={{ padding: 20, zIndex: 1 }}>{children}</Text>
    </ScreenFrame>
  </View>
);

Frame.storyName = 'Screen Frame';

Frame.args = {
  children: 'Place anything inside this',
  bgSource: { uri: DEFAULT_BACKGROUND },
  colors: ['#9BE7FF', '#8EBBFF'],
};
