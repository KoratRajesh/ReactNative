import { Show, StyledText } from '@components';
import { View } from 'react-native';
import type { Props } from './types';
import FastImage, { FastImageProps } from 'react-native-fast-image';
import styles from './styles';
import { colors, gradients } from '@foundation';
import { useEffect, useMemo } from 'react';
import MatchAction from '../MatchAction';
import MatchMetaData from '../MatchMetaData';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
} from 'react-native-reanimated';

const ANIMATION_DURATION = 300;
const ANIMATION_DELAY = 200;

const MatchItem = ({
  item,
  isRecentMatch,
  flattenedIndex,
  rowIndex,
}: Props) => {
  const isSuperliked = item.matchUserActions.isSuperliked;
  const isComplimented = item.matchUserActions.compliments.length > 0;
  const imageOpacity = useSharedValue(0);
  const imageScale = useSharedValue(0.6);
  const translateY = useSharedValue(-50); // Controls translation from top

  const compliment = isComplimented
    ? item.matchUserActions.compliments[0].message
    : '';
  const isVerified = item.otherUserProfile.isProfileVerified;
  const isCrushMatch = !!item.inviteYourCrushDetails;
  const crushText =
    item.inviteYourCrushDetails?.inviteUserType === 'INVITEE'
      ? '♥️ Your crush'
      : '♥️ Has a crush on you';

  const hasUserAction = isSuperliked || isComplimented || isCrushMatch;
  const gradientColors = isCrushMatch
    ? [colors.semantics.aquaGreen, colors.semantics.aquaGreen]
    : isSuperliked
    ? gradients.extraDarkBlue
    : [colors.common.white, colors.common.white];

  const imageSource: FastImageProps['source'] = useMemo(() => {
    return { uri: item.otherUserProfile.userMedia[0].photoUrl };
  }, [item.otherUserProfile.userMedia]);

  const animatedStyles = useAnimatedStyle(
    () => ({
      opacity: imageOpacity.value,
      transform: [
        { translateY: translateY.value }, // Translate down as it scales
        { scale: imageScale.value }, // Scale uniformly (zoom effect)
      ],
    }),
    []
  );

  useEffect(() => {
    const delay = rowIndex * ANIMATION_DELAY;
    imageOpacity.value = withDelay(
      delay,
      withTiming(1, { duration: ANIMATION_DURATION })
    );
    imageScale.value = withDelay(
      delay,
      withTiming(1, { duration: ANIMATION_DURATION })
    );
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: ANIMATION_DURATION })
    );
  }, [imageOpacity, imageScale, rowIndex, translateY]);

  const tagToRender = useMemo(() => {
    if (isRecentMatch) {
      return <NewTag />;
    }
    if (!item.otherUserProfile.activityStatus) {
      return null;
    }
    return <ActiveTag title={item.otherUserProfile.activityStatus} />;
  }, [isRecentMatch, item.otherUserProfile.activityStatus]);

  return (
    <View
      style={[
        styles.wrapper,
        { marginLeft: flattenedIndex % 2 === 0 ? 20 : 8 },
      ]}
    >
      <Animated.View style={[styles.animatedWrapper, animatedStyles]}>
        <View style={[{ flex: 1 }, hasUserAction ? null : styles.bottomRadius]}>
          <FastImage
            source={imageSource}
            style={[
              styles.media,
              styles.topRadius,
              hasUserAction ? null : styles.bottomRadius,
            ]}
          />

          <View style={styles.metaDataWrapper}>
            <MatchMetaData
              dob={item.otherUserProfile.dob}
              humorMatchPercentage={item.matchDetails.humorMatchPercentage}
              isVerified={isVerified}
              name={item.otherUserProfile.firstName}
            />
          </View>
        </View>
        <Show when={hasUserAction}>
          <View style={styles.matchActionWrapper}>
            <MatchAction
              compliment={compliment}
              crushText={crushText}
              gradientColors={gradientColors}
              isCrushMatch={isCrushMatch}
              isSuperLiked={isSuperliked}
            />
          </View>
        </Show>
        {tagToRender}
      </Animated.View>
    </View>
  );
};

const NewTag = () => {
  return (
    <View style={styles.recentMatchIndicator}>
      <StyledText style={styles.recentText} variant="c1-m">
        New
      </StyledText>
    </View>
  );
};

const ActiveTag = ({ title }: { title: string }) => {
  return (
    <View style={styles.activeTag}>
      <View style={styles.activeIndicator}>
        <View style={styles.activeIndicatorDot} />
      </View>
      <StyledText style={styles.activeText} variant="c1-m">
        {title}
      </StyledText>
    </View>
  );
};

export default MatchItem;
