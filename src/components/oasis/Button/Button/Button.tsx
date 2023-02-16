import BaseButton from '../BaseButton';

import variants from './variants';

import type { Props, VariantColors } from './types';

const DEFAULT_VARIANT = 'primary';
const DEFAULT_COLOR_SCHEME = 'green';

const Button = ({ colorScheme, variant, ...props }: Props) => {
  let variantColors: VariantColors =
    variants[DEFAULT_VARIANT][DEFAULT_COLOR_SCHEME];
  if (variant) {
    if (variant === 'primary') {
      variantColors = variants[variant][colorScheme];
    }

    if (variant === 'secondary') {
      variantColors = variants[variant][colorScheme];
    }
  }

  const appliedBackgroundColor = variantColors.backgroundColor;
  const appliedContentColor = variantColors.contentColor;
  const appliedDisabledBackgroundColor = variantColors.disabledBackgroundColor;
  const appliedPressedBackgroundColor = variantColors.pressedBackgroundColor;

  return (
    <BaseButton
      backgroundColor={appliedBackgroundColor}
      contentColor={appliedContentColor}
      disabledBackgroundColor={appliedDisabledBackgroundColor}
      pressedBackgroundColor={appliedPressedBackgroundColor}
      {...props}
    />
  );
};

export default Button;
