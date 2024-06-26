import {
  CrossIcon,
  FlipIcon,
  ScreenFrame,
  Show,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useIsFocused } from '@react-navigation/native';
import { convertBase100ToHex } from '@utils';
import { useCallback, useRef, useState } from 'react';
import { View, StyleSheet, Pressable, Platform, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Camera, CameraType } from 'react-native-camera-kit';
import { ERROR, logMessage } from '@embrace-io/react-native';
import { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const bgBlack = colors.common.black + convertBase100ToHex(80);
const CameraCaptureWrapper = ({ navigateToPrevScreen, onTakePhoto }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles: ViewStyle = {
    backgroundColor: bgBlack,
    paddingTop: Math.max(top, dimensions[12]),
  };
  const ref = useRef<Camera>(null);

  const [cameraType, setCameraType] = useState<CameraType>(CameraType.Front);

  const isFocused = useIsFocused();

  const takePhoto = async () => {
    const photo = await ref.current.capture();
    if (!photo) return;

    // const angleToRotate =
    //   photo.orientation === 'landscape-left'
    //     ? 90
    //     : photo.orientation === 'landscape-right'
    //     ? -90
    //     : 0;
    onTakePhoto(photo.uri);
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
  const toggleCareType = useCallback(() => {
    setCameraType((prev) =>
      prev === CameraType.Front ? CameraType.Back : CameraType.Front
    );
  }, []);
  return (
    <ScreenFrame colors={[bgBlack, bgBlack]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={styles.camera}>
            <Show when={isFocused}>
              <Camera
                ref={ref}
                cameraType={cameraType}
                resizeMode="contain"
                shutterPhotoSound={false}
                style={StyleSheet.absoluteFillObject}
                onError={(e) => {
                  if (Platform.OS === 'android')
                    logMessage(e.nativeEvent.errorMessage, ERROR, undefined);
                }}
              />
            </Show>
          </View>
        </View>

        <View style={styles.footer}>
          <FastImage
            source={require('@images/profile-verification-screen/shutter.webp')}
            style={[styles.footerImage, { opacity: 0 }]}
          />
          <Pressable onPress={takePhoto}>
            <FastImage
              source={require('@images/profile-verification-screen/shutter.webp')}
              style={styles.footerImage}
            />
          </Pressable>
          <Pressable style={styles.flipWrapper} onPress={toggleCareType}>
            <FlipIcon color={colors.common.white} size={dimensions[6.5]} />
          </Pressable>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CameraCaptureWrapper;
