import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { memo, useReducer } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { Show, StyledText } from '@components';
import { Profile } from '@api/v3/matches/types';
import { getAge } from '@utils';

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
          <StyledText style={styles.nameText}>
            {profile.firstName}, {getAge(new Date(profile.dob))}
          </StyledText>
          <Show when={profile.isProfileVerified}>
            <FastImage
              source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
              style={styles.verifiedIcon}
            />
          </Show>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    height: CARD_HEIGHT,
    marginRight: dimensions[3],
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
    ...StyleSheet.absoluteFillObject,
  },
  imageWrapper: {
    flex: 1,
    gap: 2,
  },
  nameInfoWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],
  },
  nameText: {
    color: colors.typography.tDisabled,
  },
  verifiedIcon: {
    aspectRatio: 1,
    height: dimensions[2.5],
  },
});

export default memo(ProfileCard);
