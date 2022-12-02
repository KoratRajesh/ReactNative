import { Pressable, View } from 'react-native';

import { Condition, ShadowView, StyledText } from '@components';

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
      <Condition isTrue={hasButton}>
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
      </Condition>
    </ShadowView>
  );
};

export { Card };
