import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import React, { useCallback, useEffect, useMemo } from 'react';
import { colors, dimensions, GTMaruFont } from '@foundation';
import { useHeaderAnimation, useIconAnimation } from './hooks';

// import AnimatedLottieView from 'lottie-react-native';
import { ComplimentCard } from '../PendingMatchCard/components';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import styles from './styles';

const duration = 500;
const horizontalMargin = 16;
const charPerLine = 32;
const animationConfig = {
  duration,
  easing: Easing.bezier(0.4, 0, 0.2, 1),
};
const AnimatedPicTileHeader = ({
  compliment,
  variant,
  pokeNote,
  isExpanded,
}: Pick<Props, 'compliment' | 'variant' | 'pokeNote'> & {
  isExpanded: boolean;
}) => {
  const isComplimented = useMemo(() => !!compliment, [compliment]);
  const isPoked = useMemo(() => !!pokeNote, [pokeNote]);
  const estimatedHeight = useMemo(() => {
    if (pokeNote) {
      const minHeight = 50;
      const charCount = pokeNote.length;
      const lines = Math.ceil(charCount / (charPerLine * 1.5));
      return Math.max(minHeight, 28 + lines * 20);
    }
    if (!isComplimented || !compliment?.message) return 0;
    const charCount = compliment.message.length;

    const minHeight =
      compliment.section === 'WATCHLIST' || compliment.section === 'ARTISTS'
        ? 80
        : 52;

    const lines = Math.ceil(charCount / charPerLine);
    return Math.max(minHeight, 20 + lines * 20);
  }, [compliment?.message, compliment?.section, isComplimented, pokeNote]);

  const topSectionHeight = useSharedValue(0);
  const topSectionBottomMargin = useSharedValue(0);
  const topSectionOpacity = useSharedValue(0);
  const topSectionHorizontalMargin = useSharedValue(horizontalMargin);
  const contentOpacity = useSharedValue(0);
  const iconScale = useSharedValue(1);

  // const isDividerVisible = isExpanded;

  // const setOnScrollDragFn = useContext(ScrollHandlerProviderSetterContext);

  const expandHeader = useCallback(() => {
    if (topSectionHeight.value) return;
    topSectionHeight.value = withTiming(estimatedHeight, animationConfig);
    topSectionBottomMargin.value = withTiming(20, animationConfig);
    topSectionOpacity.value = withTiming(1, animationConfig);
    topSectionHorizontalMargin.value = withTiming(0, animationConfig);
    contentOpacity.value = withTiming(1, {
      duration: duration * 3,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [
    contentOpacity,
    estimatedHeight,
    topSectionBottomMargin,
    topSectionHeight,
    topSectionHorizontalMargin,
    topSectionOpacity,
  ]);

  const collapseHeader = useCallback(() => {
    if (!topSectionHeight.value) return;
    topSectionHeight.value = withTiming(0, { duration });
    topSectionBottomMargin.value = withTiming(0, { duration });
    topSectionOpacity.value = withTiming(0, { duration });
    topSectionHorizontalMargin.value = withTiming(horizontalMargin, {
      duration,
    });
    contentOpacity.value = withTiming(0, { duration: duration / 3 });
  }, [
    contentOpacity,
    topSectionBottomMargin,
    topSectionHeight,
    topSectionHorizontalMargin,
    topSectionOpacity,
  ]);

  const expandIcon = useCallback(() => {
    iconScale.value = withTiming(1.375, { duration });
  }, [iconScale]);

  const collapseIcon = useCallback(() => {
    iconScale.value = withTiming(1, { duration });
  }, [iconScale]);

  useHeaderAnimation(
    isComplimented || isPoked,
    collapseHeader,
    expandHeader,
    null,
    variant
  );

  useIconAnimation(isComplimented || isPoked, expandIcon, collapseIcon);

  // Trigger animations when isExpanded changes
  useEffect(() => {
    if (isExpanded) {
      expandHeader();
    } else {
      collapseHeader();
    }
  }, [isExpanded, expandHeader, collapseHeader]);
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: topSectionOpacity.value,
      height: topSectionHeight.value,
      backgroundColor:
        variant === 'green'
          ? colors.greenShades.matchRecCard
          : colors.common.white,
      marginBottom: topSectionBottomMargin.value,
      overflow: 'hidden',
    };
  }, [variant]);

  const borderStyle = useMemo(
    () =>
      variant === 'blue' ? styles.actionWrapperBlue : styles.actionWrapperGreen,
    [variant]
  );
  return (
    <View>
      <Show when={!!pokeNote || isComplimented}>
        <>
          {/* <Show when={isDividerVisible}>
            <Divider
              color={
                variant === 'green'
                  ? colors.greenShades.greenDull2
                  : colors.divider.dividerWhiteDiv
              }
            />
          </Show> */}
          <Animated.View
            style={[styles.complimentView, borderStyle, animatedStyle]}
          >
            {pokeNote ? (
              <PokeCard contentOpacity={contentOpacity} note={pokeNote} />
            ) : (
              <ComplimentCard
                compliment={compliment!}
                contentOpacity={contentOpacity}
              />
            )}
          </Animated.View>
          {/* <Show when={isDividerVisible}>
            <FastImage
              style={styles.heartDivider}
              source={
                variant === 'blue'
                  ? require('@images/match-recommendation-screen/heart-divider-blue.webp')
                  : require('@images/match-recommendation-screen/heart-divider-green.webp')
              }
            />
          </Show> */}
        </>
      </Show>
    </View>
  );
};

// Sticky header component that will be placed outside scroll view
export const AnimatedPicTileStickyHeader = ({
  compliment,
  isSuperliked,
  name,
  variant,
  onPressHeader,
  pokeNote,
  onToggleExpand,
}: // isExpanded,
Props & { onToggleExpand: () => void; isExpanded: boolean }) => {
  const isComplimented = useMemo(() => !!compliment, [compliment]);
  const isPoked = useMemo(() => !!pokeNote, [pokeNote]);

  const iconScale = useSharedValue(1);
  const sectionName = useMemo(() => {
    switch (compliment?.section) {
      case 'POV_MEMES':
        return 'common memes';
      case 'PHOTO_DUMP':
        return 'photo';
      case 'PROMPTS':
        return 'prompt';
      case 'WATCHLIST':
        return 'binge list';
      case 'UGC_MEMES':
        return 'memes';
      case 'ARTISTS':
        return 'playlist';
      case 'USER_INTERESTS':
        return 'interests';
      case 'USER_MEME_INSIGHTS':
        return 'personality';
      default:
        return '';
    }
  }, [compliment?.section]);

  const rootElementData = useMemo(() => {
    if (pokeNote) {
      return {
        icon: require('@images/poke/poke.webp'),
        text: `${name} poked you!`,
        isLottie: false,
      };
    } else if (isSuperliked) {
      return {
        icon: require('@images/match-recommendation-screen/SuperlikeBlue.webp'),
        text: `${name} supervibed you!`,
        isLottie: false,
      };
    } else if (compliment) {
      return {
        icon: require('@images/match-recommendation-screen/blueThunder.webp'),
        text: `${name} complimented on ${sectionName}!`,
        isLottie: false,
      };
    } else {
      return {
        icon: require('@images/common/green-tick.webp'), //require('@assets/lottie/match-recommendation/sy-nudge.json'),
        text: `${name} schmoozed you!`,
        isLottie: false, //true
      };
    }
  }, [compliment, isSuperliked, name, pokeNote, sectionName]);

  const onPress = useCallback(() => {
    if (onPressHeader) {
      onPressHeader();
    }
    if (isComplimented || pokeNote) {
      onToggleExpand();
    }
  }, [onPressHeader, isComplimented, pokeNote, onToggleExpand]);

  const expandIcon = useCallback(() => {
    iconScale.value = withTiming(1.375, { duration });
  }, [iconScale]);

  const collapseIcon = useCallback(() => {
    iconScale.value = withTiming(1, { duration });
  }, [iconScale]);

  useIconAnimation(isComplimented || isPoked, expandIcon, collapseIcon);

  const borderStyle = useMemo(
    () =>
      variant === 'blue' ? styles.actionWrapperBlue : styles.actionWrapperGreen,
    [variant]
  );

  const iconScaleStyle = useAnimatedStyle(() => {
    return {
      transform:
        isComplimented || pokeNote ? undefined : [{ scale: iconScale.value }],
    };
  });

  return (
    <Pressable
      style={[
        styles.actionWrapper,
        borderStyle,
        // { borderBottomWidth: isExpanded ? 0 : 1.2 },
      ]}
      onPress={onPress}
    >
      <Animated.View style={[styles.innerActionRow, iconScaleStyle]}>
        {isComplimented ? (
          <FastImage
            resizeMode="cover"
            source={require('@images/schmoozed-you-matches-screen/iceBreaker.webp')}
            style={styles.iceBreaker}
          />
        ) : null}
        <StyledText
          variant="b2-b"
          style={{
            paddingHorizontal: dimensions[4],
            fontFamily: GTMaruFont.ItalicBold,
            color:
              variant === 'green'
                ? colors.greenShades.gShadesGreen_3
                : colors.primary.yaleBlue,
          }}
        >
          {rootElementData.text}
        </StyledText>
        {/* <Show
          when={!rootElementData.isLottie}
          fallback={
            <AnimatedLottieView
              autoPlay
              loop
              source={rootElementData.icon}
              speed={0.65}
              style={styles.actionIcon}
            />
          }
        >
          <FastImage
            resizeMode="contain"
            source={rootElementData.icon}
            style={styles.actionIcon}
          />
        </Show> */}
      </Animated.View>
    </Pressable>
  );
};

export default AnimatedPicTileHeader;
const PokeCard = React.memo(
  ({
    note,
    contentOpacity,
  }: {
    note: string;
    contentOpacity: SharedValue<number>;
  }) => {
    const opacityStyles = useAnimatedStyle(() => {
      return { opacity: contentOpacity.value };
    }, []);
    return (
      <Animated.View
        style={[
          {
            flexDirection: 'row',
            paddingHorizontal: dimensions[5],
            paddingVertical: dimensions[2],
            alignItems: 'center',
          },
          opacityStyles,
        ]}
      >
        <StyledText
          style={{ color: colors.typography.onyx, textAlign: 'center' }}
          variant="b2-m"
        >
          {note}
        </StyledText>
      </Animated.View>
    );
  }
);
