import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  Tooltip,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import {
  useScreenCapture,
  useVerificationPoseQuery,
  useFetchInitData,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Alert, Linking, View, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCameraPermission } from 'react-native-vision-camera';
import styles from './styles';
import { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import { RekogGuidelines } from '../VerificationTodos/components';

const instructions = [
  'Your face must be clearly visible',
  'You must be copying the pose exactly, including the hand gesture',
  'Ensure your face matches one of the photos in your profile',
];

const width = Dimensions.get('window').width;

const PoseVerificationInstructions = ({ navigation }: Props) => {
  const { data } = useVerificationPoseQuery({});
  const client = useQueryClient();
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      profileVerificationPlaceholder: data.profileVerificationPlaceholder,
      isRekogFaceLivenessEnabled: data.isRekogFaceLivenessEnabled,
    }),
  });
  useScreenCapture();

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

  const navigateToVerification = () => {
    if (initData?.isRekogFaceLivenessEnabled) {
      navigation.navigate('RekogVerification');
    } else {
      navigation.navigate('PoseCameraVerification');
    }
  };

  const onPress = async () => {
    AnalyticsManager.logEvent({
      eventName: 'Verify Me Button',
      eventType: EventEnum.VerificationScreen,
      properties: {
        isRekogFaceLivenessEnabled: initData?.isRekogFaceLivenessEnabled,
      },
    });

    if (hasPermission) {
      return navigateToVerification();
    }

    const status = await requestPermission();
    if (!status) {
      return Alert.alert(
        'This feature requires camera access',
        'In phone settings, tap Schmooze and turn on camera',
        [
          { text: 'Not now' },
          { text: 'Open Settings', onPress: Linking.openSettings },
        ]
      );
    }

    navigateToVerification();
    return;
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
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>Photo Verification</OutlinedText>
        </View>
        <Tooltip
          textCentered
          colorScheme="green"
          size="lg"
          textVariant="h4"
          tipXOffset={width / 2 - 40}
          label={
            initData?.isRekogFaceLivenessEnabled
              ? 'Make sure your face fits the oval properly as shown here'
              : 'Copy this pose and take a photo'
          }
        />
        <Show
          when={initData?.isRekogFaceLivenessEnabled ?? false}
          fallback={
            <View>
              <FastImage
                resizeMode="contain"
                source={{ uri: data ?? '' }}
                style={styles.poseImage}
              />
              <FastImage
                resizeMode="contain"
                source={require('@images/profile-verification-screen/verified-icon.webp')}
                style={styles.verificationIcon}
              />
            </View>
          }
        >
          <RekogGuidelines parent="instructions" />
        </Show>
        <View style={styles.instructionWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
            style={styles.instructionImage}
          />
          <View>
            <StyledText variant="h4">Verification checklist</StyledText>
            <FlatList
              renderItem={renderBulletList}
              data={
                initData?.isRekogFaceLivenessEnabled
                  ? initData?.profileVerificationPlaceholder.livenessData
                      .verificationChecklist
                  : instructions
              }
            />
          </View>
        </View>

        <View style={styles.buttonWrapper}>
          <Show when={!initData?.isRekogFaceLivenessEnabled}>
            <StyledText style={{ textAlign: 'center' }} variant="c1-m">
              🔒 This photo will only be used for verification
            </StyledText>
          </Show>
          <BaseButton label={`I'm ready`} onPress={onPress} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PoseVerificationInstructions;
