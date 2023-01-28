import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';

import {
  ForwardIcon,
  InnerShadowView,
  Show,
  Stack,
  StyledText,
  TextButton,
} from '@components';

import states from '../states';

import styles from './styles';
import { dimensions, innerShadows } from '@foundation';

import { AnimatedDetailsProps, AnimatedIconProps, Props } from './types';
import { ProfileFormScreenNavigationProp } from '../../../types';

const StatusTile = ({ picState = 'noImage', style }: Props) => {
  const navigation = useNavigation<ProfileFormScreenNavigationProp>();

  const stateData = states[picState];
  const tileStyle = { backgroundColor: stateData.tileColor };

  const isFirstRender = useRef(true);
  const hasMountingDelay = !isFirstRender.current;
  useEffect(() => {
    isFirstRender.current = false;
  }, []);

  const buttonPressHandler = () => {
    if ('button' in stateData) {
      // TODO: Add screen and navigation for guidelines page.
      // navigation.navigate(stateData.button.route);
      /**
       * TODO: Remove (redundant) console statement added to avoid ESLint unused variables
       * error.
       */
      console.log(navigation.canGoBack());
    }
  };

  const shadowOffset = {
    x: 0,
    y: innerShadows.md.y,
  };

  return (
    <InnerShadowView
      shadowOffset={shadowOffset}
      style={{ ...styles.wrapper, ...tileStyle, ...style }}
    >
      <Stack direction="row" gap={dimensions[3]} style={styles.stack}>
        <AnimatedIcon
          aspectRatio={stateData.iconAspectRatio}
          hasMountingDelay={hasMountingDelay}
          identifier={picState}
          isAnimated={stateData.isIconAnimated}
          source={{ uri: stateData.iconUrl }}
          width={stateData.iconWidth}
        />
        <AnimatedDetails
          hasMountingDelay={hasMountingDelay}
          identifier={picState}
          title={stateData.title}
        >
          <Show when={'button' in stateData}>
            <TextButton
              icon={<ForwardIcon size={dimensions[2]} />}
              label={'button' in stateData ? stateData.button.title : ''}
              size="md"
              colorScheme={
                'button' in stateData ? stateData.button.colorScheme : 'black'
              }
              onPress={buttonPressHandler}
            />
          </Show>
        </AnimatedDetails>
      </Stack>
    </InnerShadowView>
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

  const mountingDelay = hasMountingDelay ? 250 : 0;

  return (
    <Animated.View
      key={identifier}
      entering={ZoomIn.delay(mountingDelay)}
      exiting={ZoomOut.duration(200)}
    >
      <View style={styles.imageWrapper}>
        <Animated.Image
          source={source}
          style={[iconStyle, isAnimated ? animatedIconStyle : null]}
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
  const mountingDelay = hasMountingDelay ? 250 : 0;

  return (
    <Animated.View
      key={identifier}
      entering={FadeIn.delay(mountingDelay)}
      exiting={FadeOutUpShort}
    >
      <StyledText variant="b2-m">{title}</StyledText>
      {children}
    </Animated.View>
  );
};

const FadeOutUpShort = (values: {
  currentOriginY: number;
  currentHeight: number;
}) => {
  'worklet';

  const config = { easing: Easing.bezier(0.33, 1, 0.68, 1) };
  const animations = {
    originY: withTiming(values.currentOriginY + 6, config),
    opacity: withTiming(0, config),
  };

  const initialValues = {
    originY: values.currentOriginY,
    opacity: 1,
  };

  return {
    initialValues,
    animations,
  };
};

export default StatusTile;
