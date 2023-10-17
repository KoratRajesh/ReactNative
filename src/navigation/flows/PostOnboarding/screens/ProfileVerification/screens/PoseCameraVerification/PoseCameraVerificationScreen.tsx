import { CrossIcon, IconButton, ScreenFrame, Show } from '@components';
import { borderRadii, colors } from '@foundation';
import { useVerificationPoseQuery } from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import { convertBase100ToHex } from '@utils';
import { useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Pressable,
  Platform,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { Props } from './types';

const PoseCameraVerificationScreen = ({ navigation }: Props) => {
  const device = useCameraDevice('front');
  const ref = useRef<Camera>(null);

  const isFocused = useIsFocused();
  const { data } = useVerificationPoseQuery({});
  const takePhoto = async () => {
    const photo = await ref.current?.takePhoto();
    if (!photo) return;
    navigation.navigate('PhotoConfirmation', {
      photoPath:
        Platform.OS === 'android' ? 'file://' + photo.path : photo.path,
      isRejectedPose: false,
    });
  };

  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,
        }}
      >
        <Show when={isFocused}>
          <Camera
            ref={ref}
            isActive
            photo
            device={device!}
            style={StyleSheet.absoluteFillObject}
          />
        </Show>
      </View>
      <View
        style={{
          width: '100%',
          height: 92,
          backgroundColor: colors.black + convertBase100ToHex(80),
          position: 'absolute',
        }}
      >
        <View
          style={{
            top: 40,
            left: 20,
          }}
        >
          <IconButton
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
          height: 144,
          position: 'absolute',
          bottom: 0,
          flexDirection: 'row',
          backgroundColor: colors.black + convertBase100ToHex(80),
          padding: 16,
        }}
      >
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
        <Pressable
          style={{
            height: 52,
            width: 52,
            position: 'absolute',
            left: Dimensions.get('screen').width / 2 - 26,
            top: 56,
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
      </View>
    </ScreenFrame>
  );
};

export default PoseCameraVerificationScreen;
