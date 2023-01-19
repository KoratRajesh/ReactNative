import { ComponentMeta, ComponentStory } from '@storybook/react';
import { Text } from 'react-native';

import { WavyTopContainer } from './WavyTopContainer';

type WavyTopContainerType = typeof WavyTopContainer;

export default {
  title: 'components/Containers',
  component: WavyTopContainer,
} as ComponentMeta<WavyTopContainerType>;

export const WavyBox: ComponentStory<WavyTopContainerType> = ({
  children,
  ...args
}) => (
  <WavyTopContainer {...args}>
    <Text style={{ zIndex: 1 }}>{children}</Text>
  </WavyTopContainer>
);

WavyBox.storyName = 'Wavy Top Container';

WavyBox.args = {
  backgroundColor: '#EBFFAF',
  children: 'Place anything inside this',
  style: {
    height: 100,
    padding: 20,
  },
  width: '100%',
};
