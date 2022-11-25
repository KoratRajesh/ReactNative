import { View } from 'react-native';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { RawField } from './RawField';
import { StyledText } from '@components/StyledText';

type RawFieldType = typeof RawField;

export default {
  title: 'components/Form Inputs/Raw Field',
  component: RawField,
} as ComponentMeta<RawFieldType>;

const Template: ComponentStory<RawFieldType> = (args) => (
  <View style={{ width: 300 }}>
    <RawField {...args} />
  </View>
);

const args = {
  label: 'Field name',
  placeholder: 'Placeholder value',
  invalidFeedbackText: 'Invalid input message',
};

export const DefaultRawField = Template.bind({});
DefaultRawField.storyName = 'Default Field';
DefaultRawField.args = args;

export const FocusedRawField = Template.bind({});
FocusedRawField.storyName = 'Focused Field';
FocusedRawField.args = {
  ...args,
  isFocused: true,
};

export const FocusedTextWithValueField = Template.bind({});
FocusedTextWithValueField.storyName = 'Focused Field (with value)';
FocusedTextWithValueField.args = {
  ...args,
  isFocused: true,
  children: <StyledText>Some value</StyledText>,
};

export const InvalidRawField = Template.bind({});
InvalidRawField.storyName = 'Invalid Field';
InvalidRawField.args = {
  ...args,
  isInvalid: true,
};

export const DisabledRawField = Template.bind({});
DisabledRawField.storyName = 'Disabled Field';
DisabledRawField.args = {
  ...args,
  isDisabled: true,
};
