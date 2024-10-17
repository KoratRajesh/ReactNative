import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { HelperBtnProps, Props, RetryVerificationTileProps } from './types';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import styles from './styles';
import { useCallback, useEffect, useState } from 'react';

const rejectedStates = new Set([
  'REJECTED',
  'REJECTED__FACE_NOT_MATCH',
  'REJECTED__POSE_NOT_MATCH',
]);

const disablePressStates = new Set([
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
  'VERIFIED',
]);

const iconMap = {
  NA: require('@images/profile-verification-screen/na-verification.webp'),
  UNDER_REVIEW: require('@images/profile-verification-screen/pending-icon.webp'),
  VERIFIED: require('@images/profile-verification-screen/verified-icon.webp'),
  REJECTED: require('@images/profile-verification-screen/rejected-icon.webp'),
  UNDER_REVIEW__FACE_NOT_MATCH: require('@images/profile-verification-screen/pending-icon.webp'),
  UNDER_REVIEW__POSE_NOT_MATCH: require('@images/profile-verification-screen/pending-icon.webp'),
  REJECTED__FACE_NOT_MATCH: require('@images/profile-verification-screen/rejected-icon.webp'),
  REJECTED__POSE_NOT_MATCH: require('@images/profile-verification-screen/rejected-icon.webp'),
};

const ctaText = {
  NA: 'Verify your profile',
  UNDER_REVIEW: 'Verification under review',
  VERIFIED: 'You are verified',
  REJECTED: 'Verification failed',
  UNDER_REVIEW__FACE_NOT_MATCH: 'Under Review',
  UNDER_REVIEW__POSE_NOT_MATCH: 'Under Review',
  REJECTED__FACE_NOT_MATCH: 'Verification failed',
  REJECTED__POSE_NOT_MATCH: 'Verification failed',
};

const ProfileVerificationTile = ({ onPress }: Props) => {
  const { data } = useUserDetailsQuery();
  const { data: isRekogFaceLivenessEnabled = false } = useFetchInitData({
    select: (data) => data.isRekogFaceLivenessEnabled,
  });

  const state = data?.verificationState ?? 'NA';

  const retryVerificationAfterTs = data?.retryVerificationAfterTs ?? 0;

  const retryVerificationIcon = iconMap['NA'];

  const isVerificationOnHault =
    retryVerificationAfterTs > Date.now() &&
    ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(state);

  const onPressContainer = () => {
    if (disablePressStates.has(state)) return;
    onPress();
  };

  return (
    <Pressable style={styles.wrapper} onPress={onPressContainer}>
      <View style={styles.topRow}>
        <FastImage
          style={styles.icon}
          source={
            isVerificationOnHault ? retryVerificationIcon : iconMap[state]
          }
        />
        <Show
          when={!isVerificationOnHault}
          fallback={
            <RetryVerificationTile
              retryVerificationAfterTs={retryVerificationAfterTs}
            />
          }
        >
          <StyledText variant="h4">{ctaText[state]}</StyledText>
        </Show>
        <Show when={!isVerificationOnHault}>
          <Show
            when={rejectedStates.has(state)}
            fallback={
              <Show when={state == 'NA'}>
                <HelperButton label={'Verify'} onPress={onPress} />
              </Show>
            }
          >
            <HelperButton label={'Retry'} onPress={onPress} />
          </Show>
        </Show>
      </View>
      <Show
        when={
          (state === 'REJECTED__POSE_NOT_MATCH' ||
            state === 'REJECTED__FACE_NOT_MATCH') &&
          !isVerificationOnHault
        }
      >
        <StyledText style={styles.helperText} variant="b2-m">
          {state === 'REJECTED__POSE_NOT_MATCH'
            ? isRekogFaceLivenessEnabled
              ? 'Fill the oval with your face and make sure your face is clearly visible'
              : 'Copy the pose correctly and make sure your face is clearly visible'
            : 'Upload a profile photo that shows your face clearly before you retry verification'}
        </StyledText>
      </Show>
    </Pressable>
  );
};

const HelperButton = ({ onPress, label }: HelperBtnProps) => {
  return (
    <View style={styles.retryWrapper}>
      <TextButton
        icon={<ArrowIcon color={colors.primary.yaleBlue} size={16} />}
        label={label}
        size="lg"
        onPress={onPress}
      />
    </View>
  );
};
const RetryVerificationTile = ({
  retryVerificationAfterTs,
}: RetryVerificationTileProps) => {
  const calculateTimeDiff = useCallback((timestamp: number) => {
    const diffMs = timestamp - Date.now();
    const diffHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
    const diffMinutes = Math.max(
      0,
      Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
    );
    const diffText = diffHours > 0 ? `${diffHours} hrs` : `${diffMinutes} mins`;
    return `Your attempt to verify your photo has failed, please try again after ${diffText}`;
  }, []);

  const [retryVerificationText, setRetryVerificationText] = useState('');

  useEffect(() => {
    const updateTextAndScheduleNext = () => {
      setRetryVerificationText(calculateTimeDiff(retryVerificationAfterTs));

      // Calculate the remaining time and adjust the next interval dynamically
      const diffMs = retryVerificationAfterTs - Date.now();
      const nextUpdate =
        diffMs > 60 * 60 * 1000 // More than 1 hour remaining?
          ? 60 * 60 * 1000 // Update in 1 hour
          : 60 * 1000; // Update in 1 minute

      return setTimeout(updateTextAndScheduleNext, nextUpdate);
    };

    const timeoutId = updateTextAndScheduleNext(); // Initial update and scheduling

    return () => clearTimeout(timeoutId); // Cleanup on unmount
  }, [calculateTimeDiff, retryVerificationAfterTs]);

  return (
    <StyledText style={[styles.helperText, { flex: 1 }]} variant="b1-m">
      {retryVerificationText}
    </StyledText>
  );
};

export default ProfileVerificationTile;
