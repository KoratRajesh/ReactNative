import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import { StyledText } from '@components';
// import InstagramSection from '../InstagramSection';
import { styles } from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const PhotoPicker = ({
  cameraPress,
  fromBottomSheet = false,
  galleryPress,
}: Props) => {
  const extraStyles = {
    backgroundColor: fromBottomSheet ? colors.chillGrey1 : colors.white,
  };
  return (
    <>
      <View style={styles.photoPickerCards}>
        <Pressable style={[styles.card, extraStyles]} onPress={cameraPress}>
          <Image
            source={require('@images/Onboarding/Camera.webp')}
            style={styles.cardImage}
          />
          <StyledText variant="b2-m">Camera</StyledText>
        </Pressable>
        <Pressable style={[styles.card, extraStyles]} onPress={galleryPress}>
          <Image
            source={require('@images/Onboarding/Gallery.webp')}
            style={styles.cardImage}
          />
          <StyledText variant="b2-m">Gallery</StyledText>
        </Pressable>
      </View>
      {/* <InstagramSection fromBottomSheet={fromBottomSheet} /> */}
    </>
  );
};

export default PhotoPicker;
