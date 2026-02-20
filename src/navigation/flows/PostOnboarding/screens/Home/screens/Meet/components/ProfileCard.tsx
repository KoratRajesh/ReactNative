import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { memo, useReducer } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { Profile } from '@api/v3/matches/types';

interface Props {
  profile: Profile;
  onPress: (profile: Profile) => void;
}

const CARD_WIDTH = 140;
const CARD_HEIGHT = 180;

const ProfileCard = ({ profile, onPress }: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);

  return (
    <Pressable style={styles.container} onPress={() => onPress(profile)}>
      <View style={styles.imageWrapper}>
        <FastImage
          source={{ uri: profile.profilePhotoUrl }}
          style={StyleSheet.absoluteFillObject}
          onLoad={markImageAsLoaded}
        />
        {!isImageLoaded && <View style={styles.imagePlaceholder} />}
        <View style={styles.overlay}>
          <StyledText numberOfLines={1} style={styles.nameText} variant="b2-m">
            {profile.firstName}
          </StyledText>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadii.lg,
    height: CARD_HEIGHT,
    marginRight: dimensions[3],
    overflow: 'hidden',
    width: CARD_WIDTH,
  },
  imagePlaceholder: {
    backgroundColor: colors.background.arcticBlue,
    ...StyleSheet.absoluteFillObject,
  },
  imageWrapper: {
    flex: 1,
  },
  nameText: {
    color: colors.common.white,
  },
  overlay: {
    bottom: 0,
    left: 0,
    padding: dimensions[2],
    position: 'absolute',
    right: 0,
  },
});

export default memo(ProfileCard);
