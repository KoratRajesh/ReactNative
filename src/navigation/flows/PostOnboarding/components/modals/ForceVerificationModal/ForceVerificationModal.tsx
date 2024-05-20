import { BaseButton, ScreenFrame, Show, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { getAge } from '@utils';
import { Pressable, StyleSheet } from 'react-native';
import { Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';

const ForceVerificationModal = ({
  navigateToVerification,
  navigateToProfileEdit,
}) => {
  const { data } = useUserDetailsQuery();

  const onButtonPress = () => {
    if (data?.verificationState === 'REJECTED__FACE_NOT_MATCH') {
      navigateToProfileEdit();
    } else {
      navigateToVerification();
    }
  };

  const onPressEdit = () => {
    navigateToProfileEdit();
  };

  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,

          alignItems: 'center',

          justifyContent: 'center',
        }}
      >
        <View style={styles.wrapper}>
          <FastImage
            style={styles.catfishImage}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/gifs/catfish.gif',
            }}
          />
          <StyledText variant="h3">You got reported ⚠️</StyledText>
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors._newColors.typography.onyx,
            }}
          >
            Your profile was reported as suspicious of catfishing by others.
            Please verify your account to continue using schmooze
          </StyledText>
          <Pressable style={styles.imageTile} onPress={onPressEdit}>
            <View style={styles.circleWrapper}>
              <View style={styles.imageWrapper}>
                <ProfileProgressRing />
                <FastImage
                  style={styles.image}
                  source={{
                    uri:
                      (data && data.userMedia.length > 0
                        ? data.userMedia[0].photoUrl
                        : '') ?? '',
                  }}
                />
              </View>
              <View style={styles.tagWrapper}>
                <StyledText
                  variant="b2-m"
                  style={{
                    color: colors._newColors.typography.onyx,
                  }}
                >
                  Update and verify ({data?.profileCompletionPercentage}%)
                </StyledText>
              </View>
              <View
                style={{
                  position: 'absolute',
                  right: 6,
                  top: 12,
                }}
              >
                <FastImage
                  source={require('@images/user-profile-edit-screen/edit-fab.webp')}
                  style={{
                    height: 24,
                    width: 24,
                  }}
                />
              </View>
            </View>
          </Pressable>
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <StyledText
              variant="h4"
              style={{
                color: colors._newColors.typography.vampireBlack,
              }}
            >
              {data?.firstName}, {getAge(data!.dob)}
            </StyledText>
            <FastImage
              source={require('@images/profile-verification-screen/na-verification.webp')}
              style={{
                height: 16,
                width: 16,
              }}
            />
          </View>
          <View
            style={{
              width: '100%',
            }}
          >
            <BaseButton
              isDisabled={[
                'UNDER_REVIEW__POSE_NOT_MATCH',
                'UNDER_REVIEW__FACE_NOT_MATCH',
                'UNDER_REVIEW',
              ].includes(data?.verificationState ?? '')}
              label={
                [
                  'UNDER_REVIEW__POSE_NOT_MATCH',
                  'UNDER_REVIEW__FACE_NOT_MATCH',
                  'UNDER_REVIEW',
                ].includes(data?.verificationState ?? '')
                  ? 'Verification under review'
                  : 'Verify me'
              }
              onPress={onButtonPress}
            />
          </View>
          <Show
            when={[
              'UNDER_REVIEW__POSE_NOT_MATCH',
              'UNDER_REVIEW__FACE_NOT_MATCH',
              'UNDER_REVIEW',
            ].includes(data?.verificationState ?? '')}
          >
            <StyledText
              variant="c1-m"
              style={{
                color: colors._newColors.typography.onyx,
              }}
            >
              We will notify once after verification
            </StyledText>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  catfishImage: {
    aspectRatio: 303 / 180,
    width: '100%',
  },
  circleWrapper: {
    alignItems: 'center',

    justifyContent: 'center',
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },

  imageTile: {
    alignItems: 'center',
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,

    height: dimensions[32],

    padding: dimensions[1.5],
    width: dimensions[32],
  },
  tagWrapper: {
    backgroundColor: colors._newColors.others.fluorescentYellow,
    borderRadius: 20,
    bottom: 0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
  },

  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 12,
    padding: 16,
    width: Dimensions.get('screen').width - 40,
  },
});

export default ForceVerificationModal;
