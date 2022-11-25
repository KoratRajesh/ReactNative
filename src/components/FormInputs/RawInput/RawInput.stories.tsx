import { View } from 'react-native';
import { ArgTypes, ComponentMeta, ComponentStory } from '@storybook/react';

import { RawInput } from './RawInput';
import { StyledText } from '@components/StyledText';

import { Props } from './types';

type RawInputType = typeof RawInput;

export default {
  title: 'components/Form Inputs/Raw Input',
  component: RawInput,
} as ComponentMeta<RawInputType>;

const Template: ComponentStory<RawInputType> = (args) => (
  <View style={{ width: 300 }}>
    <RawInput {...args} />
  </View>
);

const args = { placeholder: 'Placholder Text' };
const argTypes: Partial<ArgTypes<Props>> = {
  children: { control: false },
  isDisabled: { name: 'Is Input Disabled' },
  isFocused: { name: 'Is Input Disabled' },
  isInvalid: { name: 'Is Input Invalid' },
  placeholder: { name: 'Placeholder' },
};

export const DefaultRawInput = Template.bind({});
DefaultRawInput.storyName = 'Default Input';
DefaultRawInput.args = args;
DefaultRawInput.argTypes = argTypes;

export const FocusedRawInput = Template.bind({});
FocusedRawInput.storyName = 'Focused Input';
FocusedRawInput.argTypes = argTypes;
FocusedRawInput.args = {
  ...args,
  isFocused: true,
};

export const FocusedTextWithValueField = Template.bind({});
FocusedTextWithValueField.storyName = 'Focused Input (with value)';
FocusedRawInput.argTypes = argTypes;
FocusedTextWithValueField.args = {
  ...args,
  isFocused: true,
  children: <StyledText>Some value</StyledText>,
};

export const InvalidRawInput = Template.bind({});
InvalidRawInput.storyName = 'Invalid Input';
InvalidRawInput.argTypes = argTypes;
InvalidRawInput.args = {
  ...args,
  isInvalid: true,
};

export const DisabledRawInput = Template.bind({});
DisabledRawInput.storyName = 'Disabled Input';
DisabledRawInput.argTypes = argTypes;
DisabledRawInput.args = {
  ...args,
  isDisabled: true,
};
