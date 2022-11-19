import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';

import { ShadowView, Stack, StyledText, TextButton } from '@components';

import { states } from './states';

import styles from './styles';
import { dimensions, innerShadows } from '@foundation';

import { AnimatedDetailsProps, AnimatedIconProps, Props } from './types';
import { ProfileFormScreenNavigationProp } from '../../types';

const ProfilePicStatusTile = ({ state = 'noImage', style }: Props) => {
  const navigation = useNavigation<ProfileFormScreenNavigationProp>();

  const stateData = states[state];
  const tileStyle = { backgroundColor: stateData.tileColor };

  const isFirstRender = useRef(true);
  const hasMountingDelay = !isFirstRender.current;
  useEffect(() => {
    isFirstRender.current = false;
  }, []);

  const buttonPressHandler = () => {
    if ('button' in stateData) {
      navigation.navigate(stateData.button.route, {
        ...stateData.button.params,
      });
    }
  };

  return (
    <ShadowView
      shadowOffset={innerShadows.md.y}
      style={{ ...styles.wrapper, ...tileStyle, ...style }}
    >
      <Stack direction="row" gap={dimensions[3]} style={styles.stack}>
        <AnimatedIcon
          aspectRatio={stateData.iconAspectRatio}
          hasMountingDelay={hasMountingDelay}
          identifier={state}
          isAnimated={stateData.isIconAnimated}
          source={{ uri: stateData.iconUrl }}
          width={stateData.iconWidth}
        />
        <AnimatedDetails
          hasMountingDelay={hasMountingDelay}
          identifier={state}
          title={stateData.title}
        >
          {'button' in stateData ? (
            <TextButton
              colorScheme={stateData.button.colorScheme}
              label={stateData.button.title}
              size="sm"
              onPress={buttonPressHandler}
            />
          ) : null}
        </AnimatedDetails>
      </Stack>
    </ShadowView>
  );
};

const AnimatedIcon = ({
  isAnimated = false,
  hasMountingDelay = false,
  aspectRatio,
  identifier,
  source,
  width,
}: AnimatedIconProps) => {
  const rotationAnimation = useSharedValue(0);
  useEffect(() => {
    if (isAnimated) {
      rotationAnimation.value = withRepeat(
        withTiming(360, { duration: 800, easing: Easing.linear }),
        -1
      );
    } else {
      rotationAnimation.value = 0;
    }
  }, [isAnimated, rotationAnimation]);

  const iconStyle = { aspectRatio, width };
  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotationAnimation.value}deg` }],
    };
  });

  const mountingDelay = hasMountingDelay ? 300 : 0;

  return (
    <Animated.View
      key={identifier}
      entering={ZoomIn.delay(mountingDelay)}
      exiting={ZoomOut.duration(250)}
    >
      <View style={styles.imageWrapper}>
        <Animated.Image
          source={source}
          style={[iconStyle, animatedIconStyle]}
        />
      </View>
    </Animated.View>
  );
};

const AnimatedDetails = ({
  children,
  hasMountingDelay,
  identifier,
  title,
}: AnimatedDetailsProps) => {
  const mountingDelay = hasMountingDelay ? 300 : 0;

  return (
    <Animated.View
      key={identifier}
      entering={FadeInDown.mass(100).delay(mountingDelay)}
      exiting={FadeOutUp}
    >
      <StyledText variant="b2-m">{title}</StyledText>
      {children}
    </Animated.View>
  );
};

export { ProfilePicStatusTile };
