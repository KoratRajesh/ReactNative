import { borderRadii, colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { View, StyleSheet, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Camera, useCameraDevice } from 'react-native-vision-camera';

const PoseCameraVerificationScreen = () => {
  const device = useCameraDevice('front');

  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <Camera isActive device={device!} style={StyleSheet.absoluteFillObject}>
        <View
          style={{
            width: '100%',
            height: 92,
            backgroundColor: colors.black + convertBase100ToHex(80),
          }}
        />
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
              uri: 'https://res.cloudinary.com/schmooze/image/upload/v1687436052/sadfgdfas_e2lsbw.jpg',
            }}
            style={{
              width: 80,
              height: 112,
              borderRadius: borderRadii['sm'],
            }}
          />
          <FastImage
            source={require('@images/profile-verification-screen/shutter.webp')}
            style={{
              height: 52,
              width: 52,
              position: 'absolute',
              left: Dimensions.get('screen').width / 2 - 26,
              top: 56,
            }}
          />
        </View>
      </Camera>
    </View>
  );
};

export default PoseCameraVerificationScreen;
