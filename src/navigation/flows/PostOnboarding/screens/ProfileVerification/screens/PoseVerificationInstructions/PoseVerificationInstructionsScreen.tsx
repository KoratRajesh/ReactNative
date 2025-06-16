import { Alert, Linking, ScrollView, View } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  useFetchInitData,
  useScreenCapture,
  useVerificationPoseQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { RekogGuidelines } from '../VerificationTodos/components';
import { dimensions } from '@foundation';
import styles from './styles';
import { useCameraPermission } from 'react-native-vision-camera';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const instructions = [
  'Your face must be clearly visible',
  'You must be copying the pose exactly, including the hand gesture',
  'Ensure your face matches one of the photos in your profile',
];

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
  const isRekogFaceLivenessEnabled = initData?.isRekogFaceLivenessEnabled;

  const navigateToVerification = () => {
    if (isRekogFaceLivenessEnabled) {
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
        isRekogFaceLivenessEnabled: isRekogFaceLivenessEnabled,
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

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>Photo Verification</OutlinedText>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.contentContainerStyle,
            { paddingBottom: isRekogFaceLivenessEnabled ? 80 : 100 },
          ]}
        >
          <View style={styles.infoHeader}>
            <View style={styles.infoHeaderInside}>
              <StyledText style={styles.infoText} variant="h4">
                {isRekogFaceLivenessEnabled
                  ? 'Make sure your face fits the oval properly as shown here'
                  : 'Copy this pose and take a photo'}
              </StyledText>
            </View>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/common/tooltip-green.webp')}
              style={styles.tooltipIcon}
            />
          </View>
          <View style={styles.insideWrap}>
            <Show
              when={isRekogFaceLivenessEnabled ?? false}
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
          </View>
          <View style={styles.instructionWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
              style={styles.instructionImage}
            />
            <View>
              <StyledText variant="h4">Verification checklist</StyledText>
              {(isRekogFaceLivenessEnabled
                ? initData?.profileVerificationPlaceholder.livenessData
                    .verificationChecklist
                : instructions
              )?.map((item) => (
                <StyledText key={item} style={styles.bulletItem} variant="b2-m">
                  {`\u2022 ${item}`}
                </StyledText>
              ))}
            </View>
          </View>
        </ScrollView>
        <View style={styles.buttonWrapper}>
          <Show when={!isRekogFaceLivenessEnabled}>
            <StyledText style={styles.bottomInfo} variant="c1-m">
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
