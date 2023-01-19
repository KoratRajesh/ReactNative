import { ComponentMeta, ComponentStory } from '@storybook/react';
import { Text } from 'react-native';

import { ShadowView } from './ShadowView';

type ShadowViewType = typeof ShadowView;

export default {
  title: 'components/Containers',
  component: ShadowView,
} as ComponentMeta<ShadowViewType>;

export const Box: ComponentStory<ShadowViewType> = ({ children, ...args }) => (
  <ShadowView {...args}>
    <Text style={{ zIndex: 1 }}>{children}</Text>
  </ShadowView>
);

Box.storyName = 'Shadow Box';

Box.args = {
  children: 'Place anything inside this',
  style: {
    height: 100,
    padding: 20,
  },
  shadowOffset: {
    x: 0,
    y: 8,
  },
};
