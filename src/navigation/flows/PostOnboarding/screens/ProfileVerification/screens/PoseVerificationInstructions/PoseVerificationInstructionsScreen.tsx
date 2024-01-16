import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useVerificationPoseQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Alert, Linking, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCameraPermission } from 'react-native-vision-camera';
import styles from './styles';
import { Props } from './types';

const PoseVerificationInstructions = ({ navigation }: Props) => {
  const { data } = useVerificationPoseQuery({});
  const client = useQueryClient();

  client.invalidateQueries({ queryKey: QueryKeyGenerator.VerificationPose() });
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[12]),
  };

  const { hasPermission, requestPermission } = useCameraPermission();

  const onPress = async () => {
    AnalyticsManager.logEvent({
      eventName: 'Verify Me Button',
      eventType: EventEnum.VerificationScreen,
    });
    if (!hasPermission) {
      const status = await requestPermission();
      if (!status) {
        Alert.alert(
          'This feature requires camera access',
          'In phone settings, tap Schmooze and turn on camera',
          [
            {
              text: 'Not now',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
      } else {
        navigation.navigate('PoseCameraVerification');
      }
    } else {
      navigation.navigate('PoseCameraVerification');
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon
                color={colors.steelBlue}
                size={dimensions[4]}
              />
            }
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>Photo Verification</OutlinedText>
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
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
            }}
          >
            🔒 This photo will be used only for verification and will be deleted
            later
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
