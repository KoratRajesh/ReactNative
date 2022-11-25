import { ComponentMeta, ComponentStory } from '@storybook/react';

import { Tag } from './Tag';
import { BidirectionalGapContainer } from '@components/BidirectionalGapContainer';

type TagType = typeof Tag;

export default {
  title: 'components/Tags/Tag',
  component: Tag,
} as ComponentMeta<TagType>;

export const Default: ComponentStory<TagType> = (args) => (
  <BidirectionalGapContainer gap={10}>
    <Tag size="lg" {...args} />
    <Tag size="md" {...args} />
    <Tag size="sm" {...args} />
  </BidirectionalGapContainer>
);

Default.storyName = 'Tag';
Default.args = {
  colorScheme: 'purple',
  label: 'Tag',
};
Default.argTypes = {
  size: { control: false },
};
