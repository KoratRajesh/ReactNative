import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import {
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors } from '@foundation';
import { useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { convertBase100ToHex } from '@utils';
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

      navigation.replace('PhotoConfirmation', {
        photoPath: photo.path,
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
      <View
        style={{
          flex: 1,
        }}
      >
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
      <View
        style={{
          width: '100%',
          height: 92,
          backgroundColor: colors.common.black + convertBase100ToHex(80),
          position: 'absolute',
        }}
      >
        <View
          style={{
            top: 40,
            left: 20,
          }}
        >
          <TopNavIconButton
            colorScheme="white"
            icon={<CrossIcon />}
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
      </View>

      <View
        style={{
          width: '100%',
          position: 'absolute',
          bottom: 0,
          flexDirection: 'row',
          backgroundColor: colors.common.black + convertBase100ToHex(80),
        }}
      >
        <View style={styles.gestureChip}>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.background.tidalGreen,
            }}
          >
            Copy the exact hand gesture
          </StyledText>
        </View>
        <View style={{ flexDirection: 'row', padding: 16 }}>
          <FastImage
            source={{
              uri: data ?? '',
            }}
            style={{
              width: 80,
              height: 112,
              borderRadius: borderRadii['sm'],
            }}
          />
          <Show
            when={!loading}
            fallback={
              <View
                style={{
                  height: 52,
                  width: 52,
                  position: 'absolute',
                  left: Dimensions.get('screen').width / 2 - 26,
                  top: 56,
                }}
              >
                <ActivityIndicator />
              </View>
            }
          >
            <Pressable
              style={{
                height: 52,
                width: 52,
                position: 'absolute',
                left: Dimensions.get('screen').width / 2 - 26,
                top: 46,
              }}
              onPress={takePhoto}
            >
              <FastImage
                source={require('@images/profile-verification-screen/shutter.webp')}
                style={{
                  height: 52,
                  width: 52,
                }}
              />
            </Pressable>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PoseCameraVerificationScreen;
