import { Text, View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { DogeContainer } from './DogeContainer';

type DogeContainerType = typeof DogeContainer;

export default {
  title: 'components/Containers',
  component: DogeContainer,
} as ComponentMeta<DogeContainerType>;

export const Default: ComponentStory<DogeContainerType> = ({
  children,
  ...args
}) => (
  <DogeContainer {...args}>
    <View key="1" style={{ padding: 20 }}>
      <Text>{children}</Text>
    </View>
  </DogeContainer>
);

Default.storyName = 'Doge Container';

Default.args = {
  children: 'Place anything inside this',
  message: 'Hi',
};
