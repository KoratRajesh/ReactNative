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
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';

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

const LGBTForceVerificationModal = ({
  navigateToProfileEdit,
}: {
  navigateToProfileEdit: () => void;
}) => {
  const { data } = useUserDetailsQuery();
  const retryVerificationAfterTs = data?.retryVerificationAfterTs ?? 0;

  const state = data?.verificationState ?? 'NA';

  const [retryVerificationText, setRetryVerificationText] = useState('');

  const [isVerificationOnHault, setIsVerificationOnHault] = useState(
    retryVerificationAfterTs > Date.now() &&
      ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(state)
  );

  // Function to calculate the time difference
  const calculateTimeDiff = useCallback((timestamp: number) => {
    const diffMs = Math.max(0, timestamp - Date.now());
    const hours = Math.floor(diffMs / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);

    if (diffMs <= 0) return ''; // No need to show text once the timer is done

    if (hours > 0) return `${hours} hr${hours > 1 ? 's' : ''}`;
    if (minutes > 0)
      return `${minutes} min${minutes > 1 ? 's' : ''} ${seconds} sec${
        seconds !== 1 ? 's' : ''
      }`;
    return `${seconds} sec${seconds !== 1 ? 's' : ''}`;
  }, []);

  // Manage the countdown logic with `useEffect`
  useEffect(() => {
    if (retryVerificationAfterTs <= Date.now()) {
      setIsVerificationOnHault(false);
      return;
    }

    const updateCountdown = () => {
      const timeDiffText = calculateTimeDiff(retryVerificationAfterTs);
      if (timeDiffText) {
        setRetryVerificationText(
          `Your attempt to verify your photo has failed, please try again after ${timeDiffText}`
        );
        setIsVerificationOnHault(true);
      } else {
        setIsVerificationOnHault(false); // Countdown completed
      }
    };

    updateCountdown(); // Initial call to set the text immediately

    const intervalId = setInterval(updateCountdown, 1000); // Update every second

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [retryVerificationAfterTs, calculateTimeDiff]);

  const onButtonPress = useCallback(() => {
    navigateToProfileEdit();
  }, [navigateToProfileEdit]);

  const onPressEdit = useCallback(() => {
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
          source={require('@images/user-profile-edit-screen/complete_profile_men.webp')}
          style={styles.bgWrap}
        />
        <View style={styles.wrapper}>
          <FastImage
            resizeMode="cover"
            source={require('@images/profile-verification-screen/lgbt-top-gradient.webp')}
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
              <FastImage
                source={require('@images/profile-verification-screen/lgbt-verified-3.webp')}
                style={styles.badge}
              />
            </View>
          </View>
          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <StyledText style={{ color: colors.common.black }} variant="b2-m">
                Is this you?
              </StyledText>
              <Pressable
                accessibilityLabel="Edit photo"
                accessibilityRole="button"
                style={styles.editButton}
                onPress={onPressEdit}
              >
                <StyledText
                  style={{ color: colors.primary.yaleBlue, marginRight: 4 }}
                  variant="b2-m"
                >
                  Edit photo
                </StyledText>
                <EditIcon size={12} />
              </Pressable>
            </View>
            <StyledText
              style={{ color: colors.typography.onyx, marginTop: 8 }}
              variant="b2-m"
            >
              Ensure you pick your photo, face clearly visible with good
              lighting, no blurring
            </StyledText>
          </View>
          <Show when={isVerificationOnHault}>
            <View style={styles.haultContainer}>
              <StyledText
                style={{ color: colors.typography.onyx, textAlign: 'center' }}
                variant="b2-m"
              >
                {retryVerificationText}
              </StyledText>
            </View>
          </Show>
          <Show
            when={!isUnderReview}
            fallback={
              <View style={styles.reviewCard}>
                <FastImage
                  source={require('@images/profile-verification-screen/pending-icon.webp')}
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
  footer: {
    marginTop: 32,
    width: '100%',
  },
  haultContainer: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.matchRecCard,
    borderRadius: 12,
    borderWidth: 1.2,
    marginBottom: 20,
    padding: 12,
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
