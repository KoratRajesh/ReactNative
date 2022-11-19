import { View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { TextField } from './TextField';

type TextFieldType = typeof TextField;

export default {
  title: 'components/Form Inputs/Text Field',
  component: TextField,
} as ComponentMeta<TextFieldType>;

const Template: ComponentStory<TextFieldType> = (args) => (
  <View style={{ width: 300 }}>
    <TextField {...args} />
  </View>
);

const args = {
  label: 'Field name',
  placeholder: 'Enter some text',
  invalidFeedbackText: 'The entered text is invalid',
};

export const DefaultTextField = Template.bind({});
DefaultTextField.storyName = 'Default Text Field';
DefaultTextField.args = args;

export const FocusedTextField = Template.bind({});
FocusedTextField.storyName = 'Focused Text Field';
FocusedTextField.args = {
  ...args,
  autoFocus: true,
};

export const FocusedTextWithValueField = Template.bind({});
FocusedTextWithValueField.storyName = 'Focused Text Field (with value)';
FocusedTextWithValueField.args = {
  ...args,
  autoFocus: true,
  defaultValue: 'Some value',
};

export const InvalidTextField = Template.bind({});
InvalidTextField.storyName = 'Invalid Text Field';
InvalidTextField.args = {
  ...args,
  defaultValue: 'Some value',
  isInvalid: true,
};

export const DisabledTextField = Template.bind({});
DisabledTextField.storyName = 'Disabled Text Field';
DisabledTextField.args = {
  ...args,
  isDisabled: true,
};
