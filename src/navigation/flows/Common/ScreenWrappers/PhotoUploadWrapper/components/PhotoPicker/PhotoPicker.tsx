import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { Show, StyledText } from '@components';
// import InstagramSection from '../InstagramSection';
import { styles } from './styles';

import type { Props } from './types';
import { colors } from '@foundation';
import InstagramSection from '../InstagramSection';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

const PhotoPicker = ({
  cameraPress,
  fromBottomSheet = false,
  galleryPress,
  onSelectPhoto,
}: Props) => {
  const { data: isInstagramLinked } = useUserDetailsQuery({
    select: (data) => data.isInstagramLinked,
    notifyOnChangeProps: ['data'],
  });

  const { data } = useFetchInitData();

  const extraStyles = {
    backgroundColor: fromBottomSheet
      ? colors.monoVariants.chillGrey_1
      : colors.common.white,
    borderWidth: 1.2,
  };

  return (
    <>
      <View style={styles.photoPickerCards}>
        <Pressable style={[styles.card, extraStyles]} onPress={cameraPress}>
          <View style={styles.cardInnerWrapper}>
            <FastImage
              source={require('@images/Onboarding/Camera.webp')}
              style={styles.camera}
            />
            <StyledText variant="b2-m">Camera</StyledText>
          </View>
        </Pressable>
        <Pressable style={[styles.card, extraStyles]} onPress={galleryPress}>
          <View style={styles.cardInnerWrapper}>
            <FastImage
              source={require('@images/Onboarding/Gallery.webp')}
              style={styles.gallery}
            />
            <StyledText variant="b2-m">Gallery</StyledText>
          </View>
        </Pressable>
      </View>
      <Show when={data?.isInstagramConnectEnabled ?? false}>
        <InstagramSection
          fromBottomSheet={fromBottomSheet}
          isInstagramLinked={isInstagramLinked ?? false}
          onSelectPhoto={onSelectPhoto}
          onLoginSuccess={() => {
            if (onSelectPhoto) {
              onSelectPhoto();
            }
          }}
        />
      </Show>
    </>
  );
};

export default PhotoPicker;
