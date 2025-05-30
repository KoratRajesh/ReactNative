import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';
import {
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useRef, useState } from 'react';

import FastImage from 'react-native-fast-image';
import { Props } from './types';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
import { useVerificationPoseQuery } from '@hooks';

const PoseCameraVerificationScreen = ({ navigation }: Props) => {
  const ref = useRef<Camera>(null);

  const [loading, setLoading] = useState(false);

  const isFocused = useIsFocused();
  const { data } = useVerificationPoseQuery({});

  const takePhoto = async () => {
    setLoading(true);
    const photo = await ref.current.capture();
    setLoading(false);
    if (!photo) return;

    // const angleToRotate =
    //   photo.orientation === 'landscape-left'
    //     ? 90
    //     : photo.orientation === 'landscape-right'
    //     ? -90
    //     : 0;
    navigation.replace('PhotoConfirmation', {
      photoPath: photo.uri,
      isRejectedPose: false,
    });
    setLoading(false);
    // if (photo.orientation !== 'portrait') {
    //   navigation.navigate('PhotoConfirmation', {
    //     photoPath:
    //       Platform.OS === 'android' ? 'file://' + photo.path : photo.path,
    //     isRejectedPose: false,
    //   });
    // } else {
    //   ImageResizer.createResizedImage(
    //     photo.path,
    //     photo.width,
    //     photo.height,
    //     'PNG',
    //     1,
    //     angleToRotate
    //   )
    //     .then((response) => {
    //       navigation.navigate('PhotoConfirmation', {
    //         photoPath:
    //           Platform.OS === 'android'
    //             ? 'file://' + response.path
    //             : photo.path,
    //         isRejectedPose: false,
    //       });
    //       // response.uri is the URI of the new image that can now be displayed, uploaded...
    //       // response.path is the path of the new image
    //       // response.name is the name of the new image with the extension
    //       // response.size is the size of the new image
    //     })
    //     .catch((err) => {
    //       // Oops, something went wrong. Check that the filename is correct and
    //       // inspect err to get more details.
    //     });
    // }
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <Show when={isFocused}>
          <Camera
            ref={ref}
            cameraType={CameraType.Front}
            flashMode="on"
            shutterPhotoSound={false}
            style={StyleSheet.absoluteFillObject}
          />
        </Show>
      </View>
      <View style={styles.insideWrap}>
        <View style={styles.topButtom}>
          <TopNavIconButton
            colorScheme="white"
            icon={
              <CrossIcon color={colors.common.white} size={dimensions[6]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
      </View>

      <View style={styles.infoWrap}>
        <View style={styles.gestureChip}>
          <StyledText style={styles.copyHandGeture} variant="c1-m">
            Copy the exact hand gesture
          </StyledText>
        </View>
        <View style={styles.infoImageWrap}>
          <FastImage
            style={styles.infoImage}
            source={{
              uri: data ?? '',
            }}
          />
          <Show
            when={!loading}
            fallback={
              <View style={styles.fallbackWrap}>
                <ActivityIndicator />
              </View>
            }
          >
            <Pressable style={styles.takePhoto} onPress={takePhoto}>
              <FastImage
                source={require('@images/profile-verification-screen/shutter.webp')}
                style={styles.shutterImage}
              />
            </Pressable>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PoseCameraVerificationScreen;
