import { ComponentType } from 'react';
import { Animated, Pressable, View } from 'react-native';

import { IconProps, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

const WRAPPER_WIDTH = dimensions[25];

interface Args {
  color?: string;
  dragAnimatedValue: Animated.AnimatedInterpolation<string | number>;
  IconComponent: ComponentType<IconProps>;
  label: string;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const renderSwipeActionButton = ({
  IconComponent,
  dragAnimatedValue,
  label,
  onPress,
  color = colors.coolMint3,
}: Args) => {
  const translate = dragAnimatedValue.interpolate({
    inputRange: [-WRAPPER_WIDTH, 0],
    outputRange: [0, WRAPPER_WIDTH],
    extrapolate: 'clamp',
  });

  return (
    <>
      <Animated.View
        style={[
          styles.background,
          {
            backgroundColor: color,
            transform: [{ translateX: dragAnimatedValue }],
          },
        ]}
      />
      <AnimatedPressable
        style={[styles.wrapper, { transform: [{ translateX: translate }] }]}
        onPress={onPress}
      >
        <View style={styles.innerWrapper}>
          <IconComponent color={colors.vampireBlack} />
          <StyledText variant="b2-m">{label}</StyledText>
        </View>
      </AnimatedPressable>
    </>
  );
};

export default renderSwipeActionButton;
