import { AnalyticsManager, EventEnum } from '@managers';
import { BaseButton, ScreenFrame, Show, StyledText } from '@components';
import { Dimensions, View } from 'react-native';
import { Pressable, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useAppAssets, useAuth, useUserDetailsQuery } from '@hooks';

import FastImage from 'react-native-fast-image';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { getAge } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMemo } from 'react';

const ForceVerificationModal = ({
  navigateToVerification,
  navigateToProfileEdit,
}) => {
  const { data } = useUserDetailsQuery();
  const { data: catfishGif } = useAppAssets({
    select: (data) => data.gifs['catfish'],
  });
  const retryVerificationAfterTs = data?.retryVerificationAfterTs ?? 0;

  const state = data?.verificationState ?? 'NA';

  const isVerificationOnHault =
    retryVerificationAfterTs > Date.now() &&
    ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(state);

  const retryVerificationText = useMemo(() => {
    const diffMs = retryVerificationAfterTs - Date.now();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const diffText = diffHours > 0 ? `${diffHours} hrs` : `${diffMinutes} mins`;
    const text = `You've exceeded the allowed number of attempts to verify yourself, come back after ${diffText}`;
    return text;
  }, [retryVerificationAfterTs]);

  const signOutFromServer = useAuth((auth) => auth.signOut);

  const onPressSignout = () => {
    signOutFromServer();
    AnalyticsManager.logEvent({
      eventType: EventEnum.ForceVerifyProfilePrompt,
      eventName: 'Pressed Sign Out',
    });
  };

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

  const { top } = useSafeAreaInsets();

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
          <FastImage source={{ uri: catfishGif }} style={styles.catfishImage} />
          <StyledText variant="h3">You got reported ⚠️</StyledText>
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors.typography.onyx,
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
                    color: colors.typography.onyx,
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
                color: colors.typography.vampireBlack,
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
          <Show
            when={!isVerificationOnHault}
            fallback={
              <View
                style={{
                  backgroundColor: colors.background.tidalGreen,
                  borderRadius: 12,
                  borderWidth: 1.2,
                  borderColor: colors.greenShades.matchRecCard,
                  padding: 12,
                }}
              >
                <StyledText
                  style={{ color: colors.typography.onyx }}
                  variant="b2-m"
                >
                  {retryVerificationText}
                </StyledText>
              </View>
            }
          >
            <View style={{ width: '100%' }}>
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
          </Show>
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
                color: colors.typography.onyx,
              }}
            >
              We will notify once after verification
            </StyledText>
          </Show>
        </View>
        <Pressable
          style={{
            position: 'absolute',
            top: Math.max(top, 24),
            right: 24,
          }}
          onPress={onPressSignout}
        >
          <StyledText
            variant="b1-m"
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            Sign out
          </StyledText>
        </Pressable>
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
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,

    height: dimensions[32],

    padding: dimensions[1.5],
    width: dimensions[32],
  },
  tagWrapper: {
    backgroundColor: colors.others.fluorescentYellow,
    borderRadius: 20,
    bottom: 0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
  },

  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 12,
    padding: 16,
    width: Dimensions.get('screen').width - 40,
  },
});

export default ForceVerificationModal;
