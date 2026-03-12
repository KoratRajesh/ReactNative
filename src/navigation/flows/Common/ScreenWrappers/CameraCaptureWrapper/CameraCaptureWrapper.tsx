import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { CrossIcon, FlipIcon, ScreenFrame, Show } from '@components';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';
import { embedExif, readExif } from '@utils/media/exifUtils';
import { colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const bgBlack = colors.common.black + convertBase100ToHex(80);

const CameraCaptureWrapper = ({
  navigateToPrevScreen,
  onTakePhoto,
  compress = 1,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles: ViewStyle = {
    backgroundColor: bgBlack,
    paddingTop: Math.max(top, dimensions[12]),
  };
  const camera = useRef<Camera>(null);
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const device = useCameraDevice(isFrontCamera ? 'front' : 'back');
  const isFocused = useIsFocused();

  const takePhoto = async () => {
    if (!camera.current || isCapturing) return;

    try {
      setIsCapturing(true);
      const photo = await camera.current.takePhoto({
        flash: 'off',
      });

      const exifBytes = await readExif(photo.path);
      const rotatedPhoto = await manipulateAsync(photo.path, [], {
        compress,
        format: SaveFormat.JPEG,
        base64: true,
      });
      if (exifBytes) {
        await embedExif(rotatedPhoto.uri, exifBytes);
      }
      onTakePhoto(rotatedPhoto.uri);
    } catch (error) {
      console.error('Failed to take photo:', error);
    } finally {
      setIsCapturing(false);
    }
  };

  const toggleCareType = useCallback(() => {
    setIsFrontCamera((prev) => !prev);
  }, []);

  return (
    <ScreenFrame colors={[bgBlack, bgBlack]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <Pressable style={styles.closeButton} onPress={navigateToPrevScreen}>
            <CrossIcon color={colors.common.white} size={dimensions[5]} />
          </Pressable>
        </View>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={styles.camera}>
            <Show when={Boolean(isFocused && device)}>
              <Camera
                ref={camera}
                photo
                device={device!}
                isActive={isFocused}
                style={StyleSheet.absoluteFillObject}
              />
            </Show>
          </View>
        </View>

        <View style={styles.footer}>
          <FastImage
            source={require('@images/profile-verification-screen/shutter.webp')}
            style={[styles.footerImage, { opacity: 0 }]}
          />
          <Pressable disabled={isCapturing} onPress={takePhoto}>
            <Show
              when={!isCapturing}
              fallback={
                <View style={styles.loaderWrapper}>
                  <ActivityIndicator color={colors.common.white} size="large" />
                </View>
              }
            >
              <FastImage
                source={require('@images/profile-verification-screen/shutter.webp')}
                style={styles.footerImage}
              />
            </Show>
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
