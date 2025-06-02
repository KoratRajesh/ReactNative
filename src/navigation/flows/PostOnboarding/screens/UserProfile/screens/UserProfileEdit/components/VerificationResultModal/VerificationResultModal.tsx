import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { BaseButton, InfoIcon, StyledText } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';

const VerificationResultModal = ({ onClose, onPressCTA }: Props) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  if (!userMedia) {
    return <View />;
  }
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />

      <View style={styles.innerWrapper}>
        <View>
          <FastImage
            source={{ uri: userMedia[0]?.photoUrl }}
            style={styles.image}
          />
          <FastImage
            source={require('@assets/images/profile-verification-screen/warning.webp')}
            style={styles.warningIcon}
          />
        </View>
        <View style={styles.textWrapper}>
          <StyledText style={styles.text} variant="h3">
            Verification failed
          </StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Ensure your face is clearly visible in one of the photos in your
            profile
          </StyledText>
        </View>
        <View style={styles.infoWrapper}>
          <View style={{ transform: [{ scaleY: -1 }] }}>
            <InfoIcon
              color={colors.greenShades.gShadesGreen_3}
              size={dimensions[4]}
            />
          </View>
          <StyledText
            style={{ color: colors.greenShades.gShadesGreen_3, flex: 1 }}
            variant="b2-m"
          >
            The new photo will replace the first photo in your profile
          </StyledText>
        </View>
        <BaseButton label="Change your profile photo" onPress={onPressCTA} />
      </View>
    </View>
  );
};

export default VerificationResultModal;
