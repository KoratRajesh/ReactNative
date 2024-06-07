import { View } from 'react-native';
import { Props } from './types';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { BaseButton, InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';

const FaceUnmatchModal = ({ onSubmit, profilePhoto }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="cover"
          source={{ uri: profilePhoto }}
          style={styles.image}
        />
        <FastImage
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.danger}
        />
      </View>
      <View style={styles.textContainer}>
        <StyledText style={styles.text} variant="h3">
          Verification failed
        </StyledText>
        <StyledText
          style={[styles.text, { color: colors.typography.onyx }]}
          variant="b2-m"
        >
          Ensure your face is clearly visible in one of the photos in your
          profile
        </StyledText>
      </View>
      <View style={styles.tipWrapper}>
        <View style={styles.infoIcon}>
          <InfoIcon color={colors.greenShades.gShadesGreen_3} size={16} />
        </View>
        <StyledText style={styles.tooltipText} variant="b2-m">
          {'The new photo will replace the first photo in your profile'}
        </StyledText>
      </View>
      <BaseButton label="Change your profile photo" onPress={onSubmit} />
    </View>
  );
};

export default FaceUnmatchModal;
