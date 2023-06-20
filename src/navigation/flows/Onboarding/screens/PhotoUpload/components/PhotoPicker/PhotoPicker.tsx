import { View } from 'react-native';
import { Image } from 'expo-image';

import { StyledText } from '@components';
import { styles } from './styles';

const PhotoPicker = () => {
  return (
    <View style={styles.photoPickerCards}>
      <View style={styles.card}>
        <Image
          source={require('@images/Onboarding/Camera.webp')}
          style={styles.cardImage}
        />
        <StyledText variant="b2-m">Camera</StyledText>
      </View>
      <View style={styles.card}>
        <Image
          source={require('@images/Onboarding/Gallery.webp')}
          style={styles.cardImage}
        />
        <StyledText variant="b2-m">Gallery</StyledText>
      </View>
    </View>
  );
};

export default PhotoPicker;
