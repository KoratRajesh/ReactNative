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
import { FlatList } from 'react-native-gesture-handler';

const instructions = [
  'Your face must be clearly visible',
  'You must be copying the pose exactly, \n  including the hand gesture',
  'Ensure your face matches one of the photos in\n   your profile',
];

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
  const renderBulletList = ({ item }) => {
    return (
      <StyledText
        style={styles.bulletItem}
        variant="b2-m"
      >{`\u2022 ${item}`}</StyledText>
    );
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
        <View>
          <FastImage
            resizeMode="contain"
            style={styles.poseImage}
            source={{
              uri: data ?? '',
            }}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/profile-verification-screen/verified-icon.webp')}
            style={{
              height: 24,
              aspectRatio: 1,
              position: 'absolute',
              bottom: 8,
              right: 8,
            }}
          />
        </View>
        <View style={styles.instructionWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
            style={styles.instructionImage}
          />
          <View>
            <StyledText variant="h4">For Successful verification</StyledText>
            <FlatList data={instructions} renderItem={renderBulletList} />
          </View>
        </View>

        <View style={styles.buttonWrapper}>
          <StyledText style={{ textAlign: 'center' }} variant="c1-m">
            🔒 This photo will only be used for verification
          </StyledText>
          <BaseButton label={`I'm ready`} onPress={onPress} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PoseVerificationInstructions;
