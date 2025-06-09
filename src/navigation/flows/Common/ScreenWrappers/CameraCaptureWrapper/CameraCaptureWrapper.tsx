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
import { View, StyleSheet, Pressable, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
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
  const camera = useRef<Camera>(null);
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const device = useCameraDevice(isFrontCamera ? 'front' : 'back');
  const isFocused = useIsFocused();

  const takePhoto = async () => {
    if (!camera.current) return;

    try {
      const photo = await camera.current.takePhoto({
        flash: 'off',
      });

      onTakePhoto(photo.path);
    } catch (error) {
      console.error('Failed to take photo:', error);
    }
  };

  const toggleCareType = useCallback(() => {
    setIsFrontCamera((prev) => !prev);
  }, []);

  return (
    <ScreenFrame colors={[bgBlack, bgBlack]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={
              <CrossIcon color={colors.common.white} size={dimensions[6]} />
            }
            onPress={navigateToPrevScreen}
          />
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
