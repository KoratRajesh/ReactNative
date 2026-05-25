import { memo, useMemo } from 'react';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { convertBase100ToHex } from '@utils';

interface ProfileVerificationSuccessModalProps {
  isLGBT?: boolean;
  onPreviewProfile: () => void;
  onClose: () => void;
}

const SCREEN_WIDTH = Dimensions.get('screen').width;
const WRAPPER_WIDTH = SCREEN_WIDTH - 40;
const BACKDROP_COLOR = colors.common.black + convertBase100ToHex(80);

const ProfileVerificationSuccessModal = ({
  isLGBT = false,
  onPreviewProfile,
  onClose,
}: ProfileVerificationSuccessModalProps) => {
  const { data } = useUserDetailsQuery();

  const photoUrl = useMemo(
    () => data?.userMedia?.[0]?.photoUrl ?? '',
    [data?.userMedia]
  );

  const badgeSource = useMemo(
    () =>
      isLGBT
        ? require('@images/profile-verification-screen/lgbt-verified-2.webp')
        : require('@images/profile-verification-screen/verified-green.webp'),
    [isLGBT]
  );

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Close modal"
        accessibilityRole="button"
        style={styles.bgDrop}
        onPress={onClose}
      />
      <View style={styles.wrapper}>
        {isLGBT ? (
          <FastImage
            resizeMode="cover"
            source={require('@images/profile-verification-screen/lgbt-top-gradient.webp')}
            style={styles.lgbtTopGradient}
          />
        ) : null}
        <View style={styles.imageContainer}>
          <FastImage
            resizeMode="cover"
            style={styles.profileImage}
            source={{
              uri: photoUrl,
              priority: FastImage.priority.normal,
            }}
          />
          <View style={styles.badgeWrapper}>
            <FastImage
              resizeMode="contain"
              source={badgeSource}
              style={styles.badge}
            />
          </View>
        </View>
        <StyledText style={styles.title} variant="h3">
          You are verified
        </StyledText>
        <StyledText style={styles.subtitle} variant={isLGBT ? 'b1-m' : 'b2-m'}>
          Verification successful. A badge added to your profile!
        </StyledText>
        <Pressable
          accessibilityRole="button"
          style={styles.previewButton}
          onPress={onPreviewProfile}
        >
          <StyledText style={styles.previewText} variant="h4">
            Preview profile
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    height: 44,
    width: 44,
  },
  badgeWrapper: {
    alignSelf: 'center',
    bottom: 0,
    position: 'absolute',
  },
  bgDrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BACKDROP_COLOR,
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  imageContainer: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 16,
    height: 158,
    marginBottom: 20,
    marginTop: 16,
    paddingBottom: 22,
    width: 100,
  },
  lgbtTopGradient: {
    height: 90,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  previewButton: {
    marginBottom: 8,
    marginTop: 24,
  },
  previewText: {
    color: colors.primary.yaleBlue,
  },
  profileImage: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 16,
    borderWidth: 1.2,
    height: '100%',
    width: '100%',
  },
  subtitle: {
    color: colors.typography.onyx,
    paddingHorizontal: 16,
    paddingTop: 8,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    borderRadius: 20,
    overflow: 'hidden',
    padding: 16,
    width: WRAPPER_WIDTH,
  },
});

export default memo(ProfileVerificationSuccessModal);
