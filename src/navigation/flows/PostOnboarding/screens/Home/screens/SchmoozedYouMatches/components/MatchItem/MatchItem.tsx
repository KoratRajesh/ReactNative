import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';
import { Image, View } from 'react-native';
import { LockIcon, Show, StyledText } from '@components';
import { borderRadii, colors, gradients } from '@foundation';
import { useEffect, useMemo } from 'react';

import MatchAction from '../MatchAction';
import MatchMetaData from '../MatchMetaData';
import type { Props } from './types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';

const ANIMATION_DURATION = 300;
const ANIMATION_DELAY = 200;

const MatchItem = ({
  item,
  isRecentMatch,
  flattenedIndex,
  rowIndex,
  isLocked = false,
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
  const isCrushMatch = !!item.inviteYourCrushDetails;
  const crushText =
    item.inviteYourCrushDetails?.inviteUserType === 'INVITEE'
      ? '♥️ Your crush'
      : '♥️ Has a crush on you';

  const hasUserAction =
    (isSuperliked || isComplimented || isCrushMatch || isPoke) && !isLocked;
  const gradientColors = isCrushMatch
    ? [colors.semantics.aquaGreen, colors.semantics.aquaGreen]
    : isSuperliked
    ? gradients.extraDarkBlue
    : [colors.common.white, colors.common.white];

  const imageSource: FastImageProps['source'] = useMemo(() => {
    return { uri: item?.otherUserProfile?.userMedia?.[0]?.photoUrl ?? '' };
  }, [item]);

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
      return <View />;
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
          <Show
            when={!isLocked}
            fallback={
              <BlurredPhoto
                hasUserAction={hasUserAction}
                url={item?.otherUserProfile?.userMedia?.[0]?.photoUrl ?? ''}
              />
            }
          >
            <FastImage
              source={imageSource}
              style={[
                styles.media,
                styles.topRadius,
                hasUserAction ? null : styles.bottomRadius,
              ]}
            />
          </Show>

          <View style={styles.metaDataWrapper}>
            <Show when={!isLocked}>
              <MatchMetaData
                dob={item.otherUserProfile.dob}
                humorMatchPercentage={item.matchDetails.humorMatchPercentage}
                isVerified={isVerified}
                name={item.otherUserProfile.firstName}
              />
            </Show>
          </View>
        </View>
        <Show when={hasUserAction}>
          <View style={styles.matchActionWrapper}>
            <MatchAction
              compliment={compliment}
              crushText={crushText}
              gradientColors={gradientColors}
              isCrushMatch={isCrushMatch}
              isPoke={isPoke}
              isSuperLiked={isSuperliked}
            />
          </View>
        </Show>
        <Show when={!isLocked}>{tagToRender}</Show>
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

export const ActiveTag = ({ title }: { title: string }) => {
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
