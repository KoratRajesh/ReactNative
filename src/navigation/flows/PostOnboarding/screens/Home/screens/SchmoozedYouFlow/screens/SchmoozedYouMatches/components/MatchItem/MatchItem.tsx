import { Show, StyledText } from '@components';
import { View } from 'react-native';
import type { MatchActionProps, MatchDataProps, Props } from './types';
import FastImage, { FastImageProps } from 'react-native-fast-image';
import styles from './styles';
import { getAge } from '@utils';
import { colors, gradients } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';

const MatchItem = ({ item, isFetching, isRecentMatch }: Props) => {
  const isSuperliked = item.matchUserActions.isSuperliked;
  const isComplimented = item.matchUserActions.compliments.length > 0;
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
    if (isFetching)
      return require('@images/schmoozed-you-matches-screen/sy-placeholder.webp');
    return { uri: item.otherUserProfile.userMedia[0].photoUrl };
  }, [isFetching, item.otherUserProfile.userMedia]);

  return (
    <View style={styles.wrapper}>
      <View style={[{ flex: 1 }, hasUserAction ? null : styles.bottomRadius]}>
        <FastImage
          source={imageSource}
          style={[
            styles.media,
            styles.topRadius,
            hasUserAction ? null : styles.bottomRadius,
          ]}
        />
        <Show when={!isFetching}>
          <View style={styles.metaDataWrapper}>
            <MetaData
              dob={item.otherUserProfile.dob}
              humorMatchPercentage={item.matchDetails.humorMatchPercentage}
              isVerified={isVerified}
              name={item.otherUserProfile.firstName}
            />
          </View>
        </Show>
      </View>
      <Show when={hasUserAction ? !isFetching : false}>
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
      <Show when={isRecentMatch}>
        <View style={styles.recentMatchIndicator}>
          <StyledText style={styles.recentText} variant="c1-m">
            New
          </StyledText>
        </View>
      </Show>
    </View>
  );
};

const MatchAction = ({
  compliment,
  isSuperLiked,
  isCrushMatch,
  gradientColors,
  crushText,
}: MatchActionProps) => {
  const matchActionAsset = isCrushMatch
    ? null
    : isSuperLiked
    ? require('@images/common/YellowStar.webp')
    : require('@images/match-recommendation-screen/blueThunder.webp');
  return (
    <LinearGradient colors={gradientColors} style={styles.bottomRadius}>
      <Show when={compliment.length > 0}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/iceBreaker.webp')}
          style={styles.thunder}
        />
      </Show>
      <View
        style={[
          styles.matchAction,
          isSuperLiked ? styles.superlikePadding : null,
          compliment.length > 0 ? styles.complimentHeight : null,
        ]}
      >
        <Show when={isSuperLiked}>
          <FastImage
            source={matchActionAsset}
            style={styles.matchActionImage}
          />
        </Show>
        <StyledText
          numberOfLines={3}
          variant="b2-m"
          style={[
            { flex: 1 },
            isSuperLiked ? { color: colors.common.white } : null,
          ]}
        >
          {isCrushMatch
            ? crushText
            : isSuperLiked
            ? `Supervibed you`
            : compliment}
        </StyledText>
      </View>
    </LinearGradient>
  );
};

const MetaData = ({
  name,
  dob,
  humorMatchPercentage,
  isVerified,
}: MatchDataProps) => {
  const age = getAge(new Date(dob));
  return (
    <LinearGradient
      locations={[0, 0.3, 0.6, 1]}
      style={styles.metaData}
      colors={[
        'rgba(0, 0, 0, 0)',
        'rgba(0, 0, 0, 0.3)',
        'rgba(0, 0, 0, 0.7)',
        'rgba(0, 0, 0, 0.8)',
      ]}
    >
      <View style={styles.detailWrapper}>
        <View style={styles.nameWrapper}>
          <StyledText
            ellipsizeMode="tail"
            numberOfLines={1}
            style={[styles.text, { maxWidth: isVerified ? '70%' : '80%' }]}
            variant="h4"
          >{`${name}`}</StyledText>
          <StyledText style={styles.text}>{`, ${age}`}</StyledText>
          <Show when={isVerified}>
            <FastImage
              source={require('@images/profile-verification-screen/verified-icon.webp')}
              style={styles.verifiedIcon}
            />
          </Show>
        </View>
        <StyledText
          style={styles.flashText}
          variant="b2-m"
        >{`${humorMatchPercentage}% match`}</StyledText>
      </View>
    </LinearGradient>
  );
};

export default MatchItem;
