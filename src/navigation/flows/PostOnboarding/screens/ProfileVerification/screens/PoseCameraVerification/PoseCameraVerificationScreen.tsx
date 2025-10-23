import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import {
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';
import { colors, dimensions } from '@foundation';
import { useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
import { useVerificationPoseQuery } from '@hooks';

const PoseCameraVerificationScreen = ({ navigation }: Props) => {
  const camera = useRef<Camera>(null);
  const device = useCameraDevice('front');
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();
  const { data } = useVerificationPoseQuery({});

  const takePhoto = async () => {
    if (!camera.current) return;

    setLoading(true);
    try {
      const photo = await camera.current.takePhoto({
        flash: 'on',
      });

      const rotatedPhoto = await manipulateAsync(photo.path, [], {
        compress: 1,
        format: SaveFormat.JPEG,
        base64: true,
      });

      navigation.replace('PhotoConfirmation', {
        photoPath: rotatedPhoto.uri,
        isRejectedPose: false,
      });
    } catch (error) {
      console.error('Failed to take photo:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <Show when={isFocused ? Boolean(device) : null}>
          <Camera
            ref={camera}
            photo
            device={device!}
            isActive={isFocused}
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
