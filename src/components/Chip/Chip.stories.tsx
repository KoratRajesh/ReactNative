import { ComponentMeta, ComponentStory } from '@storybook/react';

import { Chip } from './Chip';
import { BidirectionalGapContainer } from '@components/BidirectionalGapContainer';

type ChipType = typeof Chip;

export default {
  title: 'components/Chip',
  component: Chip,
} as ComponentMeta<ChipType>;

const Template: ComponentStory<ChipType> = (args) => (
  <BidirectionalGapContainer gap={20}>
    <Chip {...args} />

    {/* TODO: Add icon to below Chip */}
    <Chip {...args} />
  </BidirectionalGapContainer>
);

const args = { label: 'Humor', colorScheme: 'purple' };
const argTypes = {
  icon: { control: false },
  label: { name: 'Chip Label' },
  colorScheme: { name: 'Color Scheme (when selected)' },
  isDisabled: { name: 'Is Chip Disabled' },
  isSelectedInitially: { name: 'Is Chip selected initially' },
};

export const Default = Template.bind({});
Default.argTypes = argTypes;
Default.args = { ...args };
Default.storyName = 'Default Chip';

export const Selected = Template.bind({});
Selected.argTypes = argTypes;
Selected.args = { ...args, isSelectedInitially: true };
Selected.storyName = 'Selected Chip';

export const Disabled = Template.bind({});
Disabled.argTypes = argTypes;
Disabled.args = { ...args, isDisabled: true };
Disabled.storyName = 'Disabled Chip';
