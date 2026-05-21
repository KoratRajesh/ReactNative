import {
  EditIcon,
  PrimaryButton,
  ReloadIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { memo, useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const WRAPPER_WIDTH = SCREEN_WIDTH - 40;

const rejectedStates = new Set([
  'REJECTED',
  'REJECTED__FACE_NOT_MATCH',
  'REJECTED__POSE_NOT_MATCH',
]);

const underReviewStates = new Set([
  'UNDER_REVIEW__POSE_NOT_MATCH',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW',
]);

const disablePressStates = new Set([
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
  'VERIFIED',
]);

const imageMap = {
  BG_WRAP_IMAGE: require('@images/user-profile-edit-screen/complete_profile_men.webp'),
  GRADIENT_IMAGE: require('@images/profile-verification-screen/lgbt-top-gradient.webp'),
  BADGE_IMAGE: require('@images/profile-verification-screen/lgbt-verified-3.webp'),
  PENDING_ICON: require('@images/profile-verification-screen/pending-icon.webp'),
};

const LGBTForceVerificationModal = ({
  navigateToProfileEdit,
  onDismiss,
}: {
  navigateToProfileEdit: () => void;
  onDismiss: () => void;
}) => {
  const { data } = useUserDetailsQuery();
  const retryVerificationAfterTs = data?.retryVerificationAfterTs ?? 0;

  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const hasPhoto = (data?.userMedia?.length ?? 0) > 0;
  const onButtonPress = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Clicked',
      properties: { flow: 'lgbt_verification_flow' },
    });

    if (!hasPhoto) {
      onDismiss();
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { addPhoto: true, isFromForceVerification: true },
      });
      return;
    }
    const verificationState = data?.verificationState ?? 'NA';
    const hasVerified = data?.hasAnySuccessfulProfileVerification;
    const shouldBlockVerification =
      (retryVerificationAfterTs > Date.now() &&
        ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) ||
      hasVerified ||
      ['REJECTED__POSE_NOT_MATCH', 'REJECTED__FACE_NOT_MATCH'].includes(
        verificationState
      );
    if (shouldBlockVerification || disablePressStates.has(verificationState)) {
      navigateToProfileEdit();
    } else {
      onDismiss();
      navigation.navigate('ProfileVerification', {
        screen: 'VerificationTodos',
      });
    }
  }, [
    hasPhoto,
    data?.verificationState,
    data?.hasAnySuccessfulProfileVerification,
    retryVerificationAfterTs,
    navigation,
    navigateToProfileEdit,
    onDismiss,
  ]);

  const onPressEdit = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Edit Photo',
      properties: { flow: 'lgbt_verification_flow' },
    });
    navigateToProfileEdit();
  }, [navigateToProfileEdit]);

  const isUnderReview = useMemo(
    () => underReviewStates.has(data?.verificationState ?? ''),
    [data?.verificationState]
  );

  const showRetryButton = useMemo(
    () =>
      rejectedStates.has(data?.verificationState ?? '') &&
      !data?.hasAnySuccessfulProfileVerification,
    [data?.hasAnySuccessfulProfileVerification, data?.verificationState]
  );

  const photoUrl = useMemo(
    () => data?.userMedia?.[0]?.photoUrl ?? '',
    [data?.userMedia]
  );

  return (
    <ScreenFrame>
      <View style={styles.container}>
        <FastImage
          resizeMode="cover"
          source={imageMap.BG_WRAP_IMAGE}
          style={styles.bgWrap}
        />
        <View style={styles.wrapper}>
          <FastImage
            resizeMode="cover"
            source={imageMap.GRADIENT_IMAGE}
            style={styles.lgbtTopGradient}
          />
          <StyledText style={styles.title} variant="h3">
            Verify to keep it real
          </StyledText>
          <StyledText style={styles.subtitle} variant="b2-m">
            We verify everyone to keep the LGBT community safe.
          </StyledText>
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
              <FastImage source={imageMap.BADGE_IMAGE} style={styles.badge} />
            </View>
          </View>
          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <StyledText style={styles.infoCardHeaderTitle} variant="b2-m">
                Is this you?
              </StyledText>
              <Pressable
                accessibilityLabel="Edit photo"
                accessibilityRole="button"
                style={styles.editButton}
                onPress={onPressEdit}
              >
                <StyledText style={styles.editPhotoText} variant="b2-m">
                  Edit photo
                </StyledText>
                <EditIcon size={12} />
              </Pressable>
            </View>
            <StyledText style={styles.ensureText} variant="b2-m">
              Ensure you pick your photo, face clearly visible with good
              lighting, no blurring
            </StyledText>
          </View>
          <Show
            when={!isUnderReview}
            fallback={
              <View style={styles.reviewCard}>
                <FastImage
                  source={imageMap.PENDING_ICON}
                  style={styles.reviewIcon}
                />
                <StyledText style={styles.reviewText} variant="b2-m">
                  {`Verification is under review. You will be notified once it's been reviewed.`}
                </StyledText>
              </View>
            }
          >
            <View style={styles.footer}>
              <StyledText style={styles.takesText} variant="c1-m">
                {`Takes <1 min`}
              </StyledText>
              <Show
                when={showRetryButton}
                fallback={
                  <PrimaryButton
                    isDisabled={isUnderReview}
                    label="Verify me"
                    size="lg"
                    onPress={onButtonPress}
                  />
                }
              >
                <PrimaryButton
                  icon={<ReloadIcon color={colors.common.white} />}
                  isDisabled={isUnderReview}
                  label="Verify again"
                  size="lg"
                  onPress={onButtonPress}
                />
              </Show>
            </View>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  badge: {
    height: 40,
    width: 40,
  },
  badgeWrapper: {
    alignSelf: 'center',
    bottom: 0,
    padding: 2,
    position: 'absolute',
  },
  bgWrap: StyleSheet.absoluteFillObject,
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  editButton: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  editPhotoText: {
    color: colors.primary.yaleBlue,
    marginRight: 4,
  },
  ensureText: {
    color: colors.typography.onyx,
    marginTop: 8,
  },
  footer: {
    marginTop: 32,
    width: '100%',
  },
  imageContainer: {
    borderRadius: 16,
    height: 158,
    marginBottom: 20,
    marginTop: 32,
    paddingBottom: 24,
    width: 100,
  },
  infoCard: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: 12,
    gap: 12,
    padding: 12,
    width: '100%',
  },
  infoCardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoCardHeaderTitle: {
    color: colors.common.black,
  },
  lgbtTopGradient: {
    height: 90,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  profileImage: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 20,
    borderWidth: 1.2,
    height: '100%',
    width: '100%',
  },
  reviewCard: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    padding: 8,
    width: '100%',
  },
  reviewIcon: {
    height: 32,
    width: 32,
  },
  reviewText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  subtitle: {
    color: colors.typography.onyx,
    paddingTop: 8,
    textAlign: 'center',
  },
  takesText: {
    color: colors.typography.onyx,
    marginBottom: 8,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    paddingTop: 16,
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

export default memo(LGBTForceVerificationModal);
