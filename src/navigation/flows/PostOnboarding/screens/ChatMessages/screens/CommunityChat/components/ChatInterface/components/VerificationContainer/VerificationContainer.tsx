import { BaseButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';

const VerificationContainer = ({
  onPressVerification,
}: {
  onPressVerification: () => void;
}) => {
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      verificationState: data.verificationState,
      profilePhotoUrl: data.userMedia[0]?.photoUrl,
    }),
  });
  let text = '';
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

  switch (data?.verificationState) {
    case 'NA':
      text = 'Only verified women can send messages here';
      break;
    case 'REJECTED':
    case 'REJECTED__FACE_NOT_MATCH':
    case 'REJECTED__POSE_NOT_MATCH':
      text = 'Your verification failed. Try again to join the conversation';
      break;
    case 'UNDER_REVIEW':
    case 'UNDER_REVIEW__FACE_NOT_MATCH':
    case 'UNDER_REVIEW__POSE_NOT_MATCH':
      text = 'Your verification is under review, please wait for approval';
      break;
  }
  return (
    <Pressable style={styles.wrapper} onPress={onPressVerification}>
      <View>
        <FastImage
          source={{ uri: data?.profilePhotoUrl }}
          style={styles.profileImage}
        />
        <FastImage
          source={iconMap[data?.verificationState ?? 'NA']}
          style={styles.verificationIcon}
        />
      </View>

      <StyledText
        variant="b2-m"
        style={{
          flex: 1,
        }}
      >
        {text}
      </StyledText>
      <Show
        when={
          data?.verificationState.includes('REJECTED') ||
          data?.verificationState === 'NA'
        }
      >
        <BaseButton
          label={data?.verificationState === 'NA' ? 'Verify now' : 'Try again'}
          size="xs"
          variant="outline"
          onPress={onPressVerification}
        />
      </Show>
    </Pressable>
  );
};

export default VerificationContainer;
