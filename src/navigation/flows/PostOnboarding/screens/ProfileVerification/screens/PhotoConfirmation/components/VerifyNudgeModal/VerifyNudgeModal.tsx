import { Pressable, View } from 'react-native';
import styles from './styles';
import { BaseButton, StyledText } from '@components';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
import { useMemo } from 'react';
import FastImage from 'react-native-fast-image';

const VerifyNudgeModal = ({ onClose }: Props) => {
  const { data = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const profilePhoto = useMemo(() => {
    if (!data) return '';
    return data[0].photoUrl;
  }, [data]);
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <FastImage source={{ uri: profilePhoto }} style={styles.image} />
        <View style={styles.textWrapper}>
          <StyledText style={styles.text} variant="h3">
            Get upto 3x more likes by verifying your photo
          </StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Verified users prefer to connect with other verified profiles and
            tend to Snooze unverified profiles.
          </StyledText>
        </View>
        <BaseButton
          label="Try Again"
          icon={
            <FastImage
              source={require('@images/profile-verification-screen/retry.webp')}
              style={{
                height: 12,
                width: 12,
              }}
            />
          }
        />
      </View>
    </View>
  );
};

export default VerifyNudgeModal;
