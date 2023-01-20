import { useState } from 'react';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { Chip } from './Chip';
import { BidirectionalGapContainer } from '../BidirectionalGapContainer';

type ChipType = typeof Chip;

export default {
  title: 'components/Chip',
  component: Chip,
} as ComponentMeta<ChipType>;

const Template: ComponentStory<ChipType> = ({ isSelected, ...args }) => {
  const [isChipOneSelected, setIsChipOneSelected] = useState(isSelected);
  const [isChipTwoSelected, setIsChipTwoSelected] = useState(isSelected);

  return (
    <BidirectionalGapContainer gap={20}>
      <Chip
        {...args}
        isSelected={isChipOneSelected}
        onChange={setIsChipOneSelected}
      />

      <Chip
        {...args}
        icon={<span style={{ fontSize: 14 }}>😂</span>}
        isSelected={isChipTwoSelected}
        onChange={setIsChipTwoSelected}
      />
    </BidirectionalGapContainer>
  );
};

const args = { label: 'Humor', colorScheme: 'purple', iconPosition: 'left' };
const argTypes = {
  icon: { control: false },
  label: { name: 'Chip Label' },
  colorScheme: { name: 'Color Scheme (when selected)' },
  isDisabled: { name: 'Is Chip Disabled?' },
  isSelected: { name: 'Is Chip Selected?' },
};

export const Default = Template.bind({});
Default.argTypes = argTypes;
Default.args = { ...args };
Default.storyName = 'Default Chip';

export const Selected = Template.bind({});
Selected.argTypes = argTypes;
Selected.args = { ...args, isSelected: true };
Selected.storyName = 'Selected Chip';

export const Disabled = Template.bind({});
Disabled.argTypes = argTypes;
Disabled.args = { ...args, isDisabled: true };
Disabled.storyName = 'Disabled Chip';
