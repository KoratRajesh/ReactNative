import { View, Pressable } from 'react-native';
import { StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const InvalidPhotoModal = ({ onClose, photoUri }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.actionView}>
        <StyledText style={styles.text} variant="h3">
          You cannot set this as main photo
        </StyledText>
        <FastImage source={{ uri: photoUri }} style={styles.image} />
        <FastImage
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.warningIcon}
        />
        <StyledText style={styles.text}>
          Please ensure your face is clearly visible when you pick the photo.
        </StyledText>
      </View>
    </View>
  );
};

export default InvalidPhotoModal;
