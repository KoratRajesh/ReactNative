import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { HelperBtnProps, Props } from './types';
import { Pressable, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import styles from './styles';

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
  PLACEHOLDER: require('@images/profile-verification-screen/na-verification.webp'),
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
  PLACEHOLDER: 'Upload your profile photo before verifying',
  UNDER_REVIEW: 'Verification under review',
  VERIFIED: 'You are verified',
  REJECTED: 'Verification failed',
  UNDER_REVIEW__FACE_NOT_MATCH: 'Under Review',
  UNDER_REVIEW__POSE_NOT_MATCH: 'Under Review',
  REJECTED__FACE_NOT_MATCH: 'Verification failed',
  REJECTED__POSE_NOT_MATCH: 'Verification failed',
  // REJECTED: 'Verification failed!',
  // UNDER_REVIEW__FACE_NOT_MATCH: 'Verification under review',
  // UNDER_REVIEW__POSE_NOT_MATCH: 'Verification under review',
  // REJECTED__FACE_NOT_MATCH: 'Verification failed!',
  // REJECTED__POSE_NOT_MATCH: 'Verification failed!',
};

const ProfileVerificationTile = ({ onPress }: Props) => {
  const { data } = useUserDetailsQuery();
  const { data: isRekogFaceLivenessEnabled = false } = useFetchInitData({
    select: (data) => data.isRekogFaceLivenessEnabled,
  });

  const state = data?.verificationState ?? 'NA';
  const retryVerificationAfterTs = data?.retryVerificationAfterTs ?? 0;

  const retryVerificationIcon = iconMap['NA'];
  const verifiedIcon =
    data?.gender === 'Non-Binary'
      ? require('@images/profile-verification-screen/lgbt-verified.webp')
      : iconMap['VERIFIED'];

  const [isVerificationOnHault, setIsVerificationOnHault] = useState(
    retryVerificationAfterTs > Date.now() &&
      ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(state)
  );
  const [retryVerificationText, setRetryVerificationText] = useState('');

  // Function to calculate the time difference
  const calculateTimeDiff = useCallback(
    (timestamp: number) => {
      const diffMs = Math.max(0, timestamp - Date.now());
      const hours = Math.floor(diffMs / 3600000);
      const minutes = Math.floor((diffMs % 3600000) / 60000);
      const seconds = Math.floor((diffMs % 60000) / 1000);

      if (!['NA', 'REJECTED__POSE_NOT_MATCH'].includes(state)) {
        return '';
      }

      if (diffMs <= 0) return ''; // No need to show text once the timer is done

      if (hours > 0) return `${hours} hr${hours > 1 ? 's' : ''}`;
      if (minutes > 0)
        return `${minutes} min${minutes > 1 ? 's' : ''} ${seconds} sec${
          seconds !== 1 ? 's' : ''
        }`;
      return `${seconds} sec${seconds !== 1 ? 's' : ''}`;
    },
    [state]
  );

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
          `You have exceeded the number of attempts allowed to verify your photo in ${timeDiffText}. Try again later!`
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
            state === 'VERIFIED'
              ? verifiedIcon
              : isVerificationOnHault
              ? retryVerificationIcon
              : iconMap[state]
          }
        />
        <Show
          when={!isVerificationOnHault}
          fallback={
            <StyledText style={[styles.helperText, { flex: 1 }]} variant="b2-m">
              {retryVerificationText}
            </StyledText>
          }
        >
          <StyledText variant="h4">{ctaText[state]}</StyledText>
        </Show>
        <Show when={!isVerificationOnHault}>
          <Show
            when={rejectedStates.has(state)}
            fallback={
              <Show when={state === 'NA'}>
                <HelperButton label="Verify" onPress={onPress} />
              </Show>
            }
          >
            <HelperButton label="Retry" onPress={onPress} />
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

const HelperButton = ({ onPress, label }: HelperBtnProps) => (
  <View style={styles.retryWrapper}>
    <TextButton
      icon={<ArrowIcon color={colors.primary.yaleBlue} size={16} />}
      label={label}
      size="lg"
      onPress={onPress}
    />
  </View>
);

export default ProfileVerificationTile;
