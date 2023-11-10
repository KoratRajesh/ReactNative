import { useRef, useState } from 'react';
import { Dimensions, LayoutChangeEvent, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { AnimatedStyledText, Show, Tag } from '@components';
import ProgressRing from '../ProgressRing';

import { useUserDetailsPercentComplete, useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

import styles from './styles';
import { colors, dimensions, gridSystem, textVariants } from '@foundation';

import type { NameAgeLabelProps, Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* Dimension calculations */
const SCREEN_WIDTH = Dimensions.get('screen').width;

const LARGE_AVATAR_SIZE = dimensions[32];
const SMALL_AVATAR_SIZE = dimensions[8];

const DEFAULT_BAR_HEIGHT = dimensions[8];
const DEFAULT_BAR_WIDTH =
  SCREEN_WIDTH - 2 * gridSystem.screenGrid.horizontalPadding;

const LARGE_LEFT_OFFSET = (DEFAULT_BAR_WIDTH - LARGE_AVATAR_SIZE) / 2;

const Avatar = ({ collapseProgress, selfRectRef, onPress }: Props) => {
  const { data } = useUserDetailsQuery();
  const age = data ? getAge(data.dob) : 0;

  const imageTileStyle = useAnimatedStyle(() => {
    const isLayoutAvailable = !!selfRectRef.current;
    let left = LARGE_LEFT_OFFSET;
    let top: number | string = '50%';

    if (isLayoutAvailable) {
      const containerHeight = selfRectRef.current.height;

      left = interpolate(
        collapseProgress.value,
        [0, 1],
        [LARGE_LEFT_OFFSET, selfRectRef.current.x]
      );

      top = interpolate(
        collapseProgress.value,
        [0, 1],
        [containerHeight / 2, (containerHeight - SMALL_AVATAR_SIZE) / 2]
      );
    }

    return { left, top };
  });

  const imageWrapperStyle = useAnimatedStyle(() => {
    return {
      padding: interpolate(
        collapseProgress.value,
        [0, 1],
        [dimensions[1.5], dimensions[0.5]]
      ),
      width: interpolate(
        collapseProgress.value,
        [0, 1],
        [LARGE_AVATAR_SIZE, SMALL_AVATAR_SIZE]
      ),
    };
  });

  const tagWrapperStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(collapseProgress.value, [0, 0.2], [1, 0]),
    };
  });

  const collapsedNameLeftOffset = SMALL_AVATAR_SIZE + dimensions[2];

  return (
    <>
      <AnimatedPressable
        style={[styles.imageTile, imageTileStyle]}
        onPress={onPress}
      >
        <View style={styles.circleWrapper}>
          <Animated.View style={[styles.imageWrapper, imageWrapperStyle]}>
            <ProfileProgressRing />
            <FastImage
              style={styles.image}
              source={{
                uri:
                  (data && data.userMedia.length > 0
                    ? data.userMedia[0].photoUrl
                    : '') ?? '',
              }}
            />
            <View
              style={{
                position: 'absolute',
                right: 6,
                top: 12,
              }}
            >
              <FastImage
                source={require('@images/user-profile-edit-screen/edit-fab.webp')}
                style={{
                  height: 24,
                  width: 24,
                }}
              />
            </View>
          </Animated.View>
          <Animated.View style={[styles.tagWrapper, tagWrapperStyle]}>
            <ProfilePercentCompleteTag />
          </Animated.View>
        </View>
      </AnimatedPressable>

      <NameAgeLabel
        additionalCollapsedLeftOffset={collapsedNameLeftOffset}
        age={age}
        collapseProgress={collapseProgress}
        isVerified={data?.isProfileVerified}
        name={data?.firstName ?? ''}
        parentFrameRef={selfRectRef}
        onPress={onPress}
      />
    </>
  );
};

const NameAgeLabel = ({
  additionalCollapsedLeftOffset,
  age,
  collapseProgress,
  name,
  parentFrameRef,
  onPress,
  isVerified,
}: NameAgeLabelProps) => {
  const [textWrapperSize, setTextWrapperSize] = useState({
    height: DEFAULT_BAR_HEIGHT,
    width: DEFAULT_BAR_WIDTH,
  });
  const { height: textWrapperHeight, width: textWrapperWidth } =
    textWrapperSize;

  const nameWrapperStyle = useAnimatedStyle(() => {
    const isParentLayoutAvailable = !!parentFrameRef.current;
    const nameImageGapVertical = dimensions[2];

    const parentWidth = isParentLayoutAvailable
      ? parentFrameRef.current.width
      : DEFAULT_BAR_WIDTH;
    const leftOffsetNormal = (parentWidth - textWrapperWidth) / 2;
    const leftOffsetCollapsed =
      (isParentLayoutAvailable ? parentFrameRef.current.x : 0) +
      additionalCollapsedLeftOffset;

    const parentHeight = isParentLayoutAvailable
      ? parentFrameRef.current.height
      : DEFAULT_BAR_HEIGHT;
    const topOffsetNormal =
      parentHeight / 2 + LARGE_AVATAR_SIZE + nameImageGapVertical;
    const topOffsetCollapsed = (parentHeight - textWrapperHeight) / 2;

    return {
      flex: 1,
      left: interpolate(
        collapseProgress.value,
        [0, 1],
        [leftOffsetNormal, leftOffsetCollapsed]
      ),
      position: 'absolute',
      top: interpolate(
        collapseProgress.value,
        [0, 1],
        [topOffsetNormal, topOffsetCollapsed]
      ),
      width: textWrapperWidth,
    };
  });
  console.log({ textWrapperWidth });

  const isLayoutComputedOnce = useRef(false);
  const textStyle = useAnimatedStyle(() => {
    const h3FontSize = textVariants['h3'].fontSize;
    const h4FontSize = textVariants['h4'].fontSize;

    const fontSize = interpolate(
      collapseProgress.value,
      [0, 1],
      [h3FontSize, h4FontSize]
    );

    return {
      alignSelf: 'center',
      textAlign: 'left',
      fontSize,
      width: textWrapperWidth,
    };
  });

  const layoutHandler = ({ nativeEvent }: LayoutChangeEvent) => {
    isLayoutComputedOnce.current = true;
    const newHeight = nativeEvent.layout.height;
    const newWidth = nativeEvent.layout.width;

    if (textWrapperHeight !== newHeight || textWrapperWidth !== newWidth) {
      setTextWrapperSize({
        height: newHeight,
        width: newWidth,
      });
    }
  };

  return (
    <Animated.View style={nameWrapperStyle}>
      <Pressable
        style={{
          flexDirection: 'row',
          gap: dimensions[2],
          backgroundColor: colors.red,
          // flex: 1
        }}
        onPress={onPress}
      >
        <AnimatedStyledText
          style={textStyle}
          variant="h3"
          onLayout={layoutHandler}
        >
          {name}, {age}
        </AnimatedStyledText>
        <Show when={isVerified ?? false}>
          <FastImage
            source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
        </Show>
      </Pressable>
    </Animated.View>
  );
};

const ProfileProgressRing = () => {
  const { percentComplete } = useUserDetailsPercentComplete();

  return (
    <ProgressRing
      completePercent={percentComplete}
      style={styles.percentRing}
    />
  );
};

const ProfilePercentCompleteTag = () => {
  const { percentComplete } = useUserDetailsPercentComplete();
  const percentCompleteLabel = `${percentComplete}% completed`;

  return <Tag colorScheme="white" label={percentCompleteLabel} size="md" />;
};

export default Avatar;
export { ProfilePercentCompleteTag, ProfileProgressRing };
