import { StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { BottomModalRef, PrimaryButton, ReloadIcon } from '@components';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  RenderedComponentProps,
  ProfileCompletionNavigationProp,
} from '../types';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';

const VerificationField = ({
  onValueChange,
  userData,
}: RenderedComponentProps) => {
  const navigation = useNavigation<ProfileCompletionNavigationProp>();
  const verificationState = userData?.verificationState ?? 'NA';
  const retryVerificationAfterTs = userData?.retryVerificationAfterTs ?? 0;

  const [isVerificationOnHault, setIsVerificationOnHault] = useState(
    retryVerificationAfterTs > Date.now() &&
      ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)
  );
  const [remainingTime, setRemainingTime] = useState('');

  const calculateTimeDiff = useCallback(
    (timestamp: number) => {
      const diffMs = Math.max(0, timestamp - Date.now());
      const hours = Math.floor(diffMs / 3600000);
      const minutes = Math.floor((diffMs % 3600000) / 60000);
      const seconds = Math.floor((diffMs % 60000) / 1000);

      if (!['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) {
        return '';
      }

      if (diffMs <= 0) return '';

      if (hours > 0) return `${hours} hr${hours > 1 ? 's' : ''}`;
      if (minutes > 0)
        return `${minutes} min${minutes > 1 ? 's' : ''} ${seconds} sec${
          seconds !== 1 ? 's' : ''
        }`;
      return `${seconds} sec${seconds !== 1 ? 's' : ''}`;
    },
    [verificationState]
  );

  useEffect(() => {
    if (retryVerificationAfterTs <= Date.now()) {
      setIsVerificationOnHault(false);
      return;
    }

    const updateCountdown = () => {
      const timeDiffText = calculateTimeDiff(retryVerificationAfterTs);
      if (timeDiffText) {
        setRemainingTime(timeDiffText);
        setIsVerificationOnHault(true);
      } else {
        setIsVerificationOnHault(false);
      }
    };

    updateCountdown();
    const intervalId = setInterval(updateCountdown, 1000);

    return () => clearInterval(intervalId);
  }, [retryVerificationAfterTs, calculateTimeDiff]);

  const isVerified = verificationState === 'VERIFIED';
  const isUnderReview = [
    'UNDER_REVIEW',
    'UNDER_REVIEW__FACE_NOT_MATCH',
    'UNDER_REVIEW__POSE_NOT_MATCH',
  ].includes(verificationState);
  const isRejectedPose = verificationState === 'REJECTED__POSE_NOT_MATCH';
  const isRejectedFace = verificationState === 'REJECTED__FACE_NOT_MATCH';

  const faceUnmatchRef = useRef<BottomModalRef>(null);

  useEffect(() => {
    onValueChange(isVerified || isUnderReview);
  }, [isVerified, isUnderReview, onValueChange]);

  const getContent = () => {
    if (isVerificationOnHault) {
      return {
        title: 'Too many attempts',
        subTitle: `You have exceeded the number of attempts allowed to verify your photo in ${remainingTime}. Try again later!`,
      };
    }
    if (isVerified) {
      return {
        title: 'Your profile is verified, you’re good to go!',
      };
    }
    if (isUnderReview) {
      return {
        title:
          "Your verification is under review. We'll update your status once it's confirmed.",
      };
    }
    if (isRejectedPose) {
      return {
        buttonIcon: <ReloadIcon color={colors.common.white} />,
        buttonLabel: 'Retry',
        subTitle:
          'We couldn’t verify your face clearly. Please fill the frame and try again.',
        title: 'Verification failed',
      };
    }
    if (isRejectedFace) {
      return {
        buttonLabel: 'Change your profile photo',
        subTitle:
          'Add a clear profile photo showing your face before retrying verification.',
        title: 'Verification failed',
      };
    }
    return {
      buttonLabel: 'Get verified now',
      title: 'Profile verification helps others trust your profile',
    };
  };

  const { title, subTitle, buttonLabel, buttonIcon } = getContent();

  const routeToProfileVerification = () => {
    if (userData?.verificationState === 'REJECTED') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Retry Verification Button',
        properties: {
          onboarding_mode: userData?.flowName,
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Verify Profile Button',
        properties: {
          onboarding_mode: userData?.flowName,
        },
      });
    }
    navigation.navigate('ProfileVerification', {
      screen: 'VerificationTodos',
    });
  };

  const onPressButton = () => {
    // if (isVerified || isUnderReview || isVerificationOnHault) {
    //   onValueChange(isVerified);
    //   return;
    // }
    // if (isRejectedFace) {
    //   navigation.navigate('ProfileCompletion', { field: 'photos' });
    //   return;
    // }
    // navigation.navigate('ProfileVerification', { screen: 'VerificationTodos' });
    const isVerificationOnHault =
      retryVerificationAfterTs > Date.now() &&
      ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(
        userData?.verificationState ?? ''
      );
    if (
      isVerificationOnHault ||
      userData?.verificationState === 'PLACEHOLDER'
    ) {
      return;
    } else if (userData?.hasAnySuccessfulProfileVerification) {
      faceUnmatchRef.current?.present();
    } else if (userData?.verificationState === 'REJECTED__POSE_NOT_MATCH') {
      // routeToRejectedPose();
      navigation.navigate('ProfileVerification', {
        screen: 'PhotoConfirmation',
        params: {
          isRejectedPose: true,
          photoPath: '',
        },
      });
    } else if (userData?.verificationState === 'REJECTED__FACE_NOT_MATCH') {
      faceUnmatchRef.current?.present();
    } else {
      routeToProfileVerification();
    }
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader field="verification" subTitle={subTitle} title={title} />
      {!!buttonLabel && (
        <PrimaryButton
          icon={buttonIcon}
          label={buttonLabel}
          onPress={onPressButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default VerificationField;
