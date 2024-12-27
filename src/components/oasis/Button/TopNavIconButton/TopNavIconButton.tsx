import { ActivityIndicator, Pressable } from 'react-native';
import { useBouncyButtonAnimation } from '../shared/hooks';
import styles from './styles';
import colorSchemes from './colorSchemes';

import type { Props } from './types';

// TODO: Add story for this component.
const IconButton = ({
  icon,
  testID,
  onPress,
  colorScheme = 'white',
  isDisabled = false,
  isLoading = false,
  ...props
}: Props) => {
  const colors = colorSchemes[colorScheme];

  const { extrudeButton, flattenButton } = useBouncyButtonAnimation({
    isDisabled,
  });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator color={colors.contentColor} />
  ) : (
    icon
  );
  const disabledStyles = {
    borderColor: colors.disabledBorderColor,
  };

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      style={[styles.wrapper, isDisabled ? disabledStyles : null]}
      testID={testID}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      {renderedIcon}
    </Pressable>
  );
};

export default IconButton;
