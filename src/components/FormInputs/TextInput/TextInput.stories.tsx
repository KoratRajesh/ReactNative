import { View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { TextInput } from './TextInput';

type TextInputType = typeof TextInput;

export default {
  title: 'components/Form Inputs/Text Input',
  component: TextInput,
} as ComponentMeta<TextInputType>;

const Template: ComponentStory<TextInputType> = (args) => (
  <View style={{ width: 300 }}>
    <TextInput {...args} />
  </View>
);

const args = { placeholder: 'Enter some text' };

export const DefaultTextInput = Template.bind({});
DefaultTextInput.storyName = 'Default Text Input';
DefaultTextInput.args = args;

export const FocusedTextInput = Template.bind({});
FocusedTextInput.storyName = 'Focused Text Input';
FocusedTextInput.args = {
  ...args,
  autoFocus: true,
};

export const FocusedTextWithValueField = Template.bind({});
FocusedTextWithValueField.storyName = 'Focused Text Input (with value)';
FocusedTextWithValueField.args = {
  ...args,
  autoFocus: true,
  defaultValue: 'Some value',
};

export const InvalidTextInput = Template.bind({});
InvalidTextInput.storyName = 'Invalid Text Input';
InvalidTextInput.args = {
  ...args,
  defaultValue: 'Some value',
  isInvalid: true,
};

export const DisabledTextInput = Template.bind({});
DisabledTextInput.storyName = 'Disabled Text Input';
DisabledTextInput.args = {
  ...args,
  isDisabled: true,
};
