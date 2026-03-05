import { StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { PrimaryButton, ReloadIcon } from '@components';
import { useEffect } from 'react';
import {
  RenderedComponentProps,
  ProfileCompletionNavigationProp,
} from '../types';
import { useNavigation } from '@react-navigation/native';

const VerificationField = ({
  onValueChange,
  userData,
}: RenderedComponentProps) => {
  const navigation = useNavigation<ProfileCompletionNavigationProp>();
  const verificationState = userData?.verificationState ?? 'NA';
  const isVerified = verificationState === 'VERIFIED';
  const isPending = [
    'UNDER_REVIEW',
    'UNDER_REVIEW__FACE_NOT_MATCH',
    'UNDER_REVIEW__POSE_NOT_MATCH',
  ].includes(verificationState);
  const isRejectedPose = verificationState === 'REJECTED__POSE_NOT_MATCH';
  const isRejectedFace = verificationState === 'REJECTED__FACE_NOT_MATCH';

  useEffect(() => {
    onValueChange(isVerified);
  }, [isVerified, onValueChange]);

  const getContent = () => {
    if (isVerified) {
      return {
        title: 'Your profile is verified, you’re good to go!',
      };
    }
    if (isPending) {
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

  const onPressButton = () => {
    if (isVerified || isPending) {
      onValueChange(isVerified);
      return;
    }
    if (isRejectedFace) {
      navigation.navigate('ProfileCompletion', { field: 'photos' });
      return;
    }
    navigation.navigate('ProfileVerification', { screen: 'VerificationTodos' });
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
