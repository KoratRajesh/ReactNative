import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, CameraType } from 'react-native-camera-kit';

import {
  BackWithShaftIcon,
  BaseButton,
  BottomSheetProvider,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';

import { PhotoSensitivityInfo } from './components';
import styles from './styles';
import { Props } from './types';

const PhotoVerificationInit = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const onPress = () => {
    navigation.navigate('RekogVerification');
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.header}>
            <TopNavIconButton
              colorScheme="white"
              icon={<BackWithShaftIcon size={dimensions[4]} />}
              size="md"
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText>Photo Verification</OutlinedText>
          </View>
          <View style={styles.innerWrapper}>
            <View style={styles.cameraView}>
              <Camera cameraType={CameraType.Front} style={styles.camera} />
            </View>
          </View>
          <PhotoSensitivityInfo />
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton label={`Start Verification`} onPress={onPress} />
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default PhotoVerificationInit;
