import { ComponentMeta, ComponentStory } from '@storybook/react';
import { Text } from 'react-native';

import InnerShadowView from './InnerShadowView';

type InnerShadowViewType = typeof InnerShadowView;

export default {
  title: 'components/Containers',
  component: InnerShadowView,
} as ComponentMeta<InnerShadowViewType>;

export const Box: ComponentStory<InnerShadowViewType> = ({
  children,
  ...args
}) => (
  <InnerShadowView {...args}>
    <Text style={{ zIndex: 1 }}>{children}</Text>
  </InnerShadowView>
);

Box.storyName = 'Inner Shadow Box';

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
