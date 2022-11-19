import { ArgTypes, ComponentMeta, ComponentStory } from '@storybook/react';

import { BaseButton } from './BaseButton';

import { Props } from './types';

type BaseButtonType = typeof BaseButton;

export default {
  title: 'components/Button/Base Button',
  component: BaseButton,
} as ComponentMeta<BaseButtonType>;

const ButtonVariants: ComponentStory<BaseButtonType> = (args) => (
  <div style={{ width: '25%', minWidth: 370 }}>
    <BaseButton {...args} />
  </div>
);

const argTypes: Partial<ArgTypes<Props>> = {
  label: { name: 'Label/Text' },
  backgroundColor: {
    name: 'Background Color',
    control: 'color',
  },
  contentColor: {
    name: 'Content/Text Color',
    control: 'color',
  },
  disabledBackgroundColor: {
    name: 'Disabled Button Background Color',
    control: 'color',
  },
  pressedBackgroundColor: {
    name: 'Pressed Button Background Color',
    control: 'color',
  },
  icon: { control: false },
  onPress: { control: false },
  isDisabled: { name: 'Is Button Disabled' },
  isLoading: { name: 'Is Button Loading' },
};

const defaultArgs: Props = {
  size: 'lg',
  label: 'Click me',
  contentColor: '#050505',
  backgroundColor: '#baeafd',
  pressedBackgroundColor: '#cbf0fd',
  disabledBackgroundColor: '#edf9fd',
  isLoading: false,
  isDisabled: false,
};

export const LargeButton = ButtonVariants.bind({});
LargeButton.argTypes = argTypes;
LargeButton.args = {
  ...defaultArgs,
  size: 'lg',
};

export const LargeButtonLoading = ButtonVariants.bind({});
LargeButtonLoading.storyName = 'Large Button (Loading State)';
LargeButtonLoading.argTypes = argTypes;
LargeButtonLoading.args = {
  ...defaultArgs,
  size: 'lg',
  isLoading: true,
};

export const LargeButtonDisabled = ButtonVariants.bind({});
LargeButtonDisabled.storyName = 'Large Button (Disabled State)';
LargeButtonDisabled.argTypes = argTypes;
LargeButtonDisabled.args = {
  ...defaultArgs,
  size: 'lg',
  isDisabled: true,
};

export const LargeButtonIcon = ButtonVariants.bind({});
LargeButtonIcon.storyName = 'Large Button (With Icon)';
LargeButtonIcon.argTypes = argTypes;
LargeButtonIcon.args = {
  ...defaultArgs,
  size: 'lg',
};

export const SmallButton = ButtonVariants.bind({});
SmallButton.argTypes = argTypes;
SmallButton.args = {
  ...defaultArgs,
  size: 'sm',
};

export const SmallButtonLoading = ButtonVariants.bind({});
SmallButtonLoading.storyName = 'Small Button (Loading State)';
SmallButtonLoading.argTypes = argTypes;
SmallButtonLoading.args = {
  ...defaultArgs,
  size: 'sm',
  isLoading: true,
};

export const SmallButtonDisabled = ButtonVariants.bind({});
SmallButtonDisabled.storyName = 'Small Button (Disabled State)';
SmallButtonDisabled.argTypes = argTypes;
SmallButtonDisabled.args = {
  ...defaultArgs,
  size: 'sm',
  isDisabled: true,
};

export const SmallButtonIcon = ButtonVariants.bind({});
SmallButtonIcon.storyName = 'Small Button (With Icon)';
SmallButtonIcon.argTypes = argTypes;
SmallButtonIcon.args = {
  ...defaultArgs,
  size: 'sm',
};
