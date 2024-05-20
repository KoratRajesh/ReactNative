import { Show, StyledText } from '@components';
import { View } from 'react-native';
import type { MatchActionProps, MatchDataProps, Props } from './types';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { getAge } from '@utils';
import { colors, gradients } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

const MatchItem = ({ item }: Props) => {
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
    ? [
        colors._newColors.semantics.aquaGreen,
        colors._newColors.semantics.aquaGreen,
      ]
    : isSuperliked
    ? gradients.superlikeGradient
    : [colors._newColors.common.white, colors._newColors.common.white];

  return (
    <View style={styles.wrapper}>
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
      <View style={{ flex: 1 }}>
        <FastImage
          source={{ uri: item.otherUserProfile.userMedia[0].photoUrl }}
          style={[
            styles.media,
            styles.bottomRadius,
            !hasUserAction ? styles.topRadius : null,
          ]}
        />
        <View style={styles.metaDataWrapper}>
          <MetaData
            dob={item.otherUserProfile.dob}
            humorMatchPercentage={item.matchDetails.humorMatchPercentage}
            isVerified={isVerified}
            name={item.otherUserProfile.firstName}
          />
        </View>
      </View>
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
    ? require('@images/match-recommendation-screen/SuperlikeBlue.webp')
    : require('@images/match-recommendation-screen/blueThunder.webp');
  return (
    <LinearGradient colors={gradientColors} style={styles.topRadius}>
      <View style={styles.matchAction}>
        <Show when={!isCrushMatch}>
          <FastImage
            source={matchActionAsset}
            style={styles.matchActionImage}
          />
        </Show>
        <StyledText numberOfLines={1} style={{ flex: 1 }} variant="b2-m">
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
