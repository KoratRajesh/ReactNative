import { StyleSheet, Text, View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { Stack } from './Stack';

type StackType = typeof Stack;

const colors = {
  aqua: 'aqua',
  pink: 'pink',
  turquoise: 'turquoise',
};

const styles = StyleSheet.create({
  box: { padding: 20 },
  box1: { backgroundColor: colors.aqua },
  box2: { backgroundColor: colors.turquoise },
  box3: { backgroundColor: colors.pink },
});

export default {
  title: 'components/Stack',
  component: Stack,
} as ComponentMeta<StackType>;

export const Default: ComponentStory<StackType> = (args) => <Stack {...args} />;

Default.args = {
  children: [
    <View key="1" style={[styles.box, styles.box1]}>
      <Text>A</Text>
    </View>,
    <View key="2" style={[styles.box, styles.box2]}>
      <Text>B</Text>
    </View>,
    <View key="3" style={[styles.box, styles.box3]}>
      <Text>C</Text>
    </View>,
  ],
  direction: 'column',
  gap: 10,
};
