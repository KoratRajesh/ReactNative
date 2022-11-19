import { Pressable, View } from 'react-native';

import { ShadowView, StyledText } from '@components';

import { colors } from '@foundation';
import styles from './styles';

import { Props } from './types';

const Card = ({
  buttonColor,
  buttonLabel,
  children,
  hasButton,
  onPress,
  ...props
}: Props) => {
  const wrapperStyle = styles.wrapper;
  if (hasButton === true) {
    wrapperStyle['backgroundColor'] = buttonColor ?? colors.coolMint1;
  }

  const renderedButton = hasButton ? (
    <Pressable
      accessible
      accessibilityRole="button"
      style={styles.button}
      onPress={onPress}
      {...props}
    >
      <StyledText style={styles.label} variant="h4">
        {buttonLabel}
      </StyledText>
    </Pressable>
  ) : null;

  return (
    <ShadowView style={wrapperStyle}>
      <View
        style={[
          styles.contentWrapper,
          hasButton ? null : styles.contentWrapperWithoutButton,
        ]}
      >
        {children}
      </View>
      {renderedButton}
    </ShadowView>
  );
};

export { Card };
