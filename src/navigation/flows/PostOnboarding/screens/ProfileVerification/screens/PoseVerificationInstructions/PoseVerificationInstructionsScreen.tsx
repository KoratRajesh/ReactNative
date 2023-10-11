import {
  BackIcon,
  BaseButton,
  IconButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useVerificationPoseQuery } from '@hooks';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const PoseVerificationInstructions = ({ navigation }: Props) => {
  const { data } = useVerificationPoseQuery({});
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[8]),
  };

  const onPress = () => {
    navigation.navigate('PoseCameraVerification');
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <IconButton
            colorScheme="white"
            icon={<BackIcon color={colors.blueTypo} size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
        </View>
        <FastImage
          resizeMode="contain"
          source={require('@images/profile-verification-screen/verify-instruction-tooltip.webp')}
          style={{
            width: '80%',
            height: 60,
          }}
        />
        <FastImage
          resizeMode="contain"
          style={styles.poseImage}
          source={{
            uri: data ?? '',
          }}
        />
        <View style={styles.instructionBox}>
          <StyledText
            variant="b1-m"
            style={{
              textAlign: 'center',
            }}
          >
            Let’s get a perfect shot in this pose! We’ll compare it with the
            photos in your profile for verification
          </StyledText>
          <View style={styles.divider} />
          <StyledText variant="b2-m">
            🔒 This photo will be used only for verification
          </StyledText>
        </View>

        <View
          style={{
            width: '100%',
            marginHorizontal: 20,
            position: 'absolute',
            bottom: 20 + bottom,
          }}
        >
          <BaseButton label={`I'm ready`} onPress={onPress} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PoseVerificationInstructions;
