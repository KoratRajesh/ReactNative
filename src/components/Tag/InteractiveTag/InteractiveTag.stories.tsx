import { ComponentMeta, ComponentStory } from '@storybook/react';

import { InteractiveTag } from './InteractiveTag';
import { BidirectionalGapContainer } from '@components/BidirectionalGapContainer';

type InteractiveTagType = typeof InteractiveTag;

export default {
  title: 'components/Tags/Interactive Tag',
  component: InteractiveTag,
} as ComponentMeta<InteractiveTagType>;

const Template: ComponentStory<InteractiveTagType> = (args) => (
  <BidirectionalGapContainer gap={10}>
    <InteractiveTag colorScheme="blue" {...args} />
    <InteractiveTag colorScheme="purple" {...args} />
    <InteractiveTag colorScheme="yellow" {...args} />
  </BidirectionalGapContainer>
);

// Template.storyName = 'Tag';
const args = { label: 'Tag' };
const argTypes = {
  colorScheme: { control: false },
  variant: { name: 'Variant' },
  label: { name: 'Tag Label' },
};

export const Default = Template.bind({});
Default.storyName = 'Default Variant';
Default.args = { ...args, variant: 'default' };
Default.argTypes = argTypes;

export const Edit = Template.bind({});
Edit.storyName = 'Edit Variant';
Edit.args = { ...args, variant: 'edit' };
Edit.argTypes = argTypes;

export const Add = Template.bind({});
Add.storyName = 'Add Variant';
Add.args = { ...args, variant: 'add' };
Add.argTypes = argTypes;
