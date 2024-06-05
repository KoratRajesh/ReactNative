import {
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors } from '@foundation';
import { useVerificationPoseQuery } from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import { convertBase100ToHex } from '@utils';
import { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { Camera, CameraType } from 'react-native-camera-kit';
import { Props } from './types';
import { ERROR, logMessage } from '@embrace-io/react-native';
import styles from './styles';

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
      <View
        style={{
          flex: 1,
        }}
      >
        <Show when={isFocused}>
          <Camera
            ref={ref}
            cameraType={CameraType.Front}
            shutterPhotoSound={false}
            style={StyleSheet.absoluteFillObject}
            onError={(e) => {
              if (Platform.OS === 'android')
                logMessage(e.nativeEvent.errorMessage, ERROR, undefined);
            }}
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
          height: 144,
          position: 'absolute',
          bottom: 0,
          flexDirection: 'row',
          backgroundColor: colors.common.black + convertBase100ToHex(80),
          padding: 16,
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
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PoseCameraVerificationScreen;
