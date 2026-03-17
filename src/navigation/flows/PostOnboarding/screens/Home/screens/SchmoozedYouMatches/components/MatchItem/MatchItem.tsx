import { LockIcon, MatchMakerIcon, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors } from '@foundation';
import { memo, useEffect, useMemo } from 'react';
import { Image, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { convertBase100ToHex } from '@utils';
import MatchMetaData from '../MatchMetaData';
import styles from './styles';
import type { Props } from './types';

const ANIMATION_DURATION = 300;
const ANIMATION_DELAY = 200;

const MatchItem = memo(
  ({
    item,
    isRecentMatch,
    flattenedIndex,
    rowIndex,
    isLocked = false,
    shouldApplyMargin = true,
    shouldAnimate = true,
    showOtherInfoList = false,
    isOracleMatch = false,
  }: Props) => {
    const isSuperliked = item.matchUserActions.isSuperliked;
    const isPoke = Boolean(item.matchUserActions.pokeNote);
    const isComplimented = item.matchUserActions.compliments.length > 0;
    const imageOpacity = useSharedValue(0);
    const imageScale = useSharedValue(0.6);
    const translateY = useSharedValue(-50); // Controls translation from top

    const compliment = isComplimented
      ? item.matchUserActions.compliments[0].message
      : item.matchUserActions.pokeNote || ''; //ui of poke is same as complement so using the same variable
    const isVerified = item.otherUserProfile.isProfileVerified;

    const hasUserAction =
      (isSuperliked || isComplimented || isPoke) && !isLocked;

    const profileUrl = useMemo(() => {
      const otherUserProfile = item?.otherUserProfile;
      if (!otherUserProfile) return '';
      if (
        'profilePhotoUrl' in otherUserProfile &&
        otherUserProfile.profilePhotoUrl
      ) {
        return otherUserProfile.profilePhotoUrl as string;
      }
      if (
        'userMedia' in otherUserProfile &&
        Array.isArray(otherUserProfile.userMedia) &&
        otherUserProfile.userMedia.length > 0
      ) {
        return otherUserProfile.userMedia[0].photoUrl;
      }
      return '';
    }, [item?.otherUserProfile]);
    const imageSource = useMemo(() => {
      return {
        uri: profileUrl,
      };
    }, [profileUrl]);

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
      if (isOracleMatch) {
        return (
          <View style={styles.matchMakerTag}>
            <MatchMakerIcon size={12} />
          </View>
        );
      }
      if (isRecentMatch) {
        return <NewTag />;
      }
      if (!item.otherUserProfile.activityStatus) {
        return <View />;
      }
      return <ActiveTag title={item.otherUserProfile.activityStatus} />;
    }, [isRecentMatch, item.otherUserProfile.activityStatus, isOracleMatch]);

    const wrapperMargin = useMemo(() => {
      if (shouldApplyMargin) {
        return flattenedIndex % 2 === 0 ? 20 : 9;
      }
      return flattenedIndex % 2 === 0 ? 10 : 1;
    }, [shouldApplyMargin, flattenedIndex]);

    return (
      <View
        style={[
          styles.wrapper,
          {
            marginLeft: wrapperMargin,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.animatedWrapper,
            shouldAnimate ? animatedStyles : undefined,
          ]}
        >
          <View style={styles.insideWrap}>
            <Show
              when={!isLocked}
              fallback={
                <BlurredPhoto hasUserAction={hasUserAction} url={profileUrl} />
              }
            >
              <FastImage source={imageSource} style={styles.media} />
            </Show>

            <View style={styles.metaDataWrapper}>
              <Show when={!isLocked}>
                <MatchMetaData
                  activityStatus={item.otherUserProfile.activityStatus}
                  compliment={compliment}
                  dob={item.otherUserProfile.dob}
                  hasUserAction={hasUserAction}
                  humorMatchPercentage={item.matchDetails.humorMatchPercentage}
                  isSuperLiked={isSuperliked}
                  isVerified={isVerified}
                  matchProfileHighlights={item.matchProfileHighlights}
                  name={item.otherUserProfile.firstName}
                  showOtherInfoList={showOtherInfoList}
                />
              </Show>
            </View>
          </View>
          <Show when={!isLocked}>{tagToRender}</Show>
        </Animated.View>
      </View>
    );
  }
);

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

const BlurredPhoto = ({
  url,
  hasUserAction,
}: {
  url: string;
  hasUserAction: boolean;
}) => {
  return (
    <>
      <Image
        blurRadius={40}
        source={{ uri: url }}
        style={[
          styles.media,
          styles.topRadius,
          hasUserAction ? null : styles.bottomRadius,
        ]}
      />
      <View
        style={{
          position: 'absolute',
          alignSelf: 'center',
          top: '40%',
          backgroundColor: colors.common.black + convertBase100ToHex(35),
          aspectRatio: 1,
          padding: 8,
          borderRadius: borderRadii.full,
        }}
      >
        <LockIcon size={20} />
      </View>
    </>
  );
};

export default MatchItem;
