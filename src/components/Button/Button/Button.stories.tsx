import { Stack } from '@components/Stack';
import { ArgTypes, ComponentMeta, ComponentStory } from '@storybook/react';

import { Button } from './Button';

import { Props } from './types';

type ButtonType = typeof Button;

export default {
  title: 'components/Button/Button',
  component: Button,
} as ComponentMeta<ButtonType>;

const ButtonVariants: ComponentStory<ButtonType> = (args) => (
  <Stack direction="column" gap={25}>
    <Stack direction="row" gap={10}>
      <div style={{ width: '25%', minWidth: 370 }}>
        <Button size="lg" {...args} />
      </div>
      <Button size="sm" {...args} />
    </Stack>

    <Stack direction="row" gap={10}>
      <div style={{ width: '25%', minWidth: 370 }}>
        <Button isDisabled size="lg" {...args} />
      </div>
      <Button isDisabled size="sm" {...args} />
    </Stack>

    <Stack direction="row" gap={10}>
      <div style={{ width: '25%', minWidth: 370 }}>
        <Button isLoading size="lg" {...args} />
      </div>
      <Button isLoading size="sm" {...args} />
    </Stack>

    <Stack direction="row" gap={10}>
      <div style={{ width: '25%', minWidth: 370 }}>
        <Button size="lg" {...args} />
      </div>
      <Button size="sm" {...args} />
    </Stack>
  </Stack>
);

const argTypes: Partial<ArgTypes<Props>> = {
  label: { name: 'Label/Text' },
  icon: { control: false },
  onPress: { control: false },
  isDisabled: {
    name: 'Is Button Disabled',
    control: false,
  },
  isLoading: {
    name: 'Is Button Loading',
    control: false,
  },
  colorScheme: {
    name: 'Color Scheme',
    control: false,
  },
  variant: {
    name: 'Variant',
    control: false,
  },
  size: { control: false },
};

const defaultArgs: Props = {
  label: 'Click me',
};

export const PrimaryButtonPurple = ButtonVariants.bind({});
PrimaryButtonPurple.storyName = 'Primary Button (Purple)';
PrimaryButtonPurple.argTypes = argTypes;
PrimaryButtonPurple.args = {
  ...defaultArgs,
  variant: 'primary',
  colorScheme: 'purple',
};

export const PrimaryButtonYellow = ButtonVariants.bind({});
PrimaryButtonYellow.storyName = 'Primary Button (Yellow)';
PrimaryButtonYellow.argTypes = argTypes;
PrimaryButtonYellow.args = {
  ...defaultArgs,
  variant: 'primary',
  colorScheme: 'yellow',
};

export const PrimaryButtonGreen = ButtonVariants.bind({});
PrimaryButtonGreen.storyName = 'Primary Button (Green)';
PrimaryButtonGreen.argTypes = argTypes;
PrimaryButtonGreen.args = {
  ...defaultArgs,
  variant: 'primary',
  colorScheme: 'green',
};

export const SecondaryButton = ButtonVariants.bind({});
SecondaryButton.argTypes = argTypes;
SecondaryButton.args = {
  ...defaultArgs,
  variant: 'secondary',
  colorScheme: 'white',
};
