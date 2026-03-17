import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { memo, useReducer } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { Show, StyledText, TickIcon } from '@components';
import { Profile } from '@api/v3/matches/types';
import { getAge } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';

const CARD_WIDTH = 115;
const CARD_HEIGHT = 164;
interface Props {
  profile: Profile;
  onPress: (profile: Profile) => void;
}
const ProfileCard = ({ profile, onPress }: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);

  return (
    <Pressable style={styles.container} onPress={() => onPress(profile)}>
      <View style={styles.imageWrapper}>
        <FastImage
          source={{ uri: profile.profilePhotoUrl }}
          style={styles.image}
          onLoad={markImageAsLoaded}
        />
        {!isImageLoaded && <View style={styles.imagePlaceholder} />}
        <View style={styles.nameInfoWrap}>
          <StyledText style={styles.nameText} variant="c1-m">
            {profile.firstName}, {getAge(new Date(profile.dob))}
          </StyledText>
          <Show when={profile.isProfileVerified}>
            <FastImage
              source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
              style={styles.verifiedIcon}
            />
          </Show>
        </View>
        <Show when={!!profile.revealed}>
          <View style={styles.revealedOverlayContainer}>
            <LinearGradient
              locations={[0, 0.1117, 0.2098, 0.2834, 1]}
              style={styles.revealedGradient1}
              colors={[
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0)',
              ]}
            />
            <LinearGradient
              colors={['rgba(0, 0, 0, 0.6)', 'rgba(0, 0, 0, 0.6)']}
              style={styles.revealedGradient2}
            />
            <View style={styles.revealedBadge}>
              <TickIcon
                color={colors.primary.yaleBlue}
                size={dimensions[3]}
                strokeWidth={1.6}
              />
              <View style={styles.revealedBadgeSpacer} />
              <StyledText style={styles.revealedBadgeText} variant="c1-m">
                Revealed
              </StyledText>
            </View>
          </View>
        </Show>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    height: CARD_HEIGHT,
    marginRight: 14,
    overflow: 'hidden',
    width: CARD_WIDTH,
  },
  image: {
    borderRadius: borderRadii.md,
    height: CARD_HEIGHT - 20,
    width: CARD_WIDTH,
  },
  imagePlaceholder: {
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.md,
    height: CARD_HEIGHT - 20,
    width: CARD_WIDTH,
    ...StyleSheet.absoluteFillObject,
  },
  imageWrapper: {
    flex: 1,
    gap: 8,
  },
  nameInfoWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  nameText: {
    color: colors.typography.tDisabled,
  },
  revealedBadge: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    left: dimensions[1.5],
    padding: dimensions[1],
    paddingRight: dimensions[2],
    position: 'absolute',
    top: dimensions[1.5],
  },
  revealedBadgeSpacer: {
    width: dimensions[1],
  },
  revealedBadgeText: {
    color: colors.primary.yaleBlue,
    zIndex: 1,
  },
  revealedGradient1: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealedGradient2: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  revealedOverlayContainer: {
    alignItems: 'center',
    borderRadius: 16,
    bottom: 20,
    justifyContent: 'center',
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  verifiedIcon: {
    aspectRatio: 1,
    height: dimensions[2.5],
  },
});

export default memo(ProfileCard);
