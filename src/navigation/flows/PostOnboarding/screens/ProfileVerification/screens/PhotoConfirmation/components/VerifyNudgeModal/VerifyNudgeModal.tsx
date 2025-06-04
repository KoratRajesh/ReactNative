import { Pressable, View } from 'react-native';
import styles from './styles';
import { BaseButton, RestoreIcon, StyledText } from '@components';
import { Props } from './types';
import { useInitDataMutation, useUserDetailsQuery } from '@hooks';
import { useMemo } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const VerifyNudgeModal = ({ onClose, onSubmit }: Props) => {
  const { mutateAsync } = useInitDataMutation();
  const { data = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const closeModal = () => {
    onClose();
    mutateAsync({ verifyNudgeModalShown: true });
  };
  const onTryAgain = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerificationDropoffPrompt,
      eventName: 'Try again button',
    });
    closeModal();
    setTimeout(() => {
      onSubmit();
    }, 100);
  };
  const profilePhoto = useMemo(() => {
    if (!data) return '';
    return data[0].photoUrl;
  }, [data]);
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={closeModal} />
      <View style={styles.innerWrapper}>
        <View>
          <FastImage source={{ uri: profilePhoto }} style={styles.image} />
          <FastImage
            source={require('@images/profile-verification-screen/offline.webp')}
            style={styles.offlineIcon}
          />
        </View>
        <View style={styles.textWrapper}>
          <StyledText
            style={[styles.text, { color: colors.common.black }]}
            variant="h3"
          >
            Verified profiles are trusted more and get upto{' '}
            <StyledText style={{ color: colors.primary.yaleBlue }} variant="h3">
              3x more
            </StyledText>{' '}
            likes
          </StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Verified users prefer to connect with other verified profiles and
            tend to Snooze unverified profiles.
          </StyledText>
        </View>
        <BaseButton
          icon={<RestoreIcon color={colors.common.white} />}
          label="Try Again"
          onPress={onTryAgain}
        />
      </View>
    </View>
  );
};

export default VerifyNudgeModal;
