import {
  ArrowIcon,
  BackWithShaftIcon,
  BaseButton,
  LoadingModal,
  OutlinedText,
  RestoreIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  TopNavIconButton,
  UploadIcon,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useAuth,
  useFetchInitData,
  useUploadMediaMutation,
  useUserDetailsQuery,
  useVerificationPoseMutation,
  useVerificationPoseQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useCameraPermission } from 'react-native-vision-camera';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';
import { RekogGuidelines } from '../VerificationTodos/components';
import { VerifyNudgeModal } from './components';
import styles from './styles';
import { Props } from './types';

const reviewInstructions = [
  'Schmooze will compare this photo with\n   your profile photo',
  `We’ll keep your photo and scans to verify\n  your photos in the future`,
];

const instructions = [
  'Your face must be clearly visible',
  'You must be copying the pose exactly, including the hand gesture',
  'Ensure your face matches one of the photos in your profile',
];

const PhotoConfirmationScreen = ({ navigation, route }: Props) => {
  const queryClient = useQueryClient();
  const authToken = useAuth((auth) => auth.token);
  const [canShowNudgeNodal, setCanShowNudgeNodal] = useState(false);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      setCanShowNudgeNodal(true);
      setTimeout(() => {
        navigation.goBack();
      }, 100);
    }
  };

  const { data: profile } = useUserDetailsQuery();
  const { hasPermission, requestPermission } = useCameraPermission();
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      msUploadSources: data.msUploadSources,
      userConfig: data.userAppConfig,
      isRekogFaceLivenessEnabled: data.isRekogFaceLivenessEnabled,
      profileVerificationPlaceholder: data.profileVerificationPlaceholder,
    }),
  });
  const { mutateAsync: uploadMediaMutation } = useUploadMediaMutation({});
  const { mutateAsync } = useVerificationPoseMutation({
    onError: () => {
      setLoading(false);
      Toast.show({
        type: 'warningToast',
        text1: 'Verification failed! Please try again.',
      });
    },
  });

  const [loading, setLoading] = useState(false);
  const [nudgeModalVisible, setNudgeModalVisible] = useState(false);
  const { data } = useVerificationPoseQuery({});
  const { photoPath, isRejectedPose } = route.params;
  const isRekogFaceLivenessEnabled =
    initData?.isRekogFaceLivenessEnabled ?? false;
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[12]),
  };
  const instructionsToRender = useMemo(() => {
    if (isRejectedPose) {
      return { instructions, header: 'For Successful verification' };
    } else {
      return {
        instructions: reviewInstructions,
        header: 'Review & save your photo',
      };
    }
  }, [isRejectedPose]);
  const openPrivacyPolicy = async () => {
    await Linking.openURL('https://privacy-policy.schmooze.tech');
  };

  const openVerifyModal = useCallback(() => {
    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (prev: UserProfile) => {
        return {
          ...prev,
          showVerificationModal: true,
        };
      }
    );
  }, [queryClient]);

  const onSubmit = useCallback(async () => {
    if (isRekogFaceLivenessEnabled) {
      navigation.replace('RekogVerification');
      return;
    }
    const uploadToMsServer = initData
      ? initData.msUploadSources.poseVerification
      : false;

    if (!authToken) {
      return;
    }

    if (isRejectedPose) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Retake my photo',
        properties: {
          rejected: true,
          isRekogFaceLivenessEnabled,
        },
      });

      if (!hasPermission) {
        const status = await requestPermission();

        if (!status) {
          Alert.alert(
            'This feature requires camera access',
            'In phone settings, tap Schmooze and turn on camera',
            [
              { text: 'Not now' },
              {
                text: 'Open Settings',
                onPress: () => {
                  Linking.openSettings();
                },
              },
            ]
          );
        } else {
          navigation.replace('PoseCameraVerification');
        }
      } else {
        navigation.replace('PoseCameraVerification');
      }
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Submit for Verification',
        properties: { isRekogFaceLivenessEnabled },
      });

      setLoading(true);

      const data = await uploadMediaMutation({
        filePath: photoPath,
        uploadToMsServer,
        uploadToS3Server: true,
      });

      const uploadedFromMediaServer = data.uploadedFrom == 'media-server';

      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: `Pic Uploaded - ${
          uploadedFromMediaServer ? 'Media-server' : 'Cloudinary'
        }`,
        properties: { isRekogFaceLivenessEnabled },
      });

      await mutateAsync({
        upload_id: data.upload_id ?? '',
        url_meta: data.url_meta ?? '',
        uploadToMsServer: data.uploadedFrom == 'media-server',
      });

      setLoading(false);

      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Verification Process Completed',
        properties: { isRekogFaceLivenessEnabled },
      });

      const { routes } = navigation.getState();

      if (!profile?.shouldForceVerify) {
        navigation.replace('PoseCameraVerification');

        navigation.pop();
        if (routes.length > 1) {
          navigation.pop();
        }
        openVerifyModal();
      } else {
        navigation.replace('UserProfile', {
          screen: 'UserProfileEdit',
          params: {},
        });
        openVerifyModal();
      }
    }
  }, [
    authToken,
    hasPermission,
    initData,
    isRejectedPose,
    isRekogFaceLivenessEnabled,
    mutateAsync,
    navigation,
    openVerifyModal,
    photoPath,
    profile?.shouldForceVerify,
    requestPermission,
    uploadMediaMutation,
  ]);

  const retakePhoto = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerificationScreen,
      eventName: 'Retake my photo',
      properties: { isRekogFaceLivenessEnabled },
    });
    if (isRekogFaceLivenessEnabled) {
      navigation.replace('RekogVerification');
    } else {
      navigation.replace('PoseCameraVerification');
    }
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        if (!initData?.userConfig.verifyNudgeModalShown && canShowNudgeNodal) {
          e.preventDefault();
          setNudgeModalVisible(true);
          AnalyticsManager.logEvent({
            eventType: EventEnum.VerificationDropoffPrompt,
            eventName: 'Appeared',
            properties: { isRekogFaceLivenessEnabled },
          });
          return;
        }
      }
    });
    return listener;
  }, [
    canShowNudgeNodal,
    initData?.userConfig.verifyNudgeModalShown,
    isRekogFaceLivenessEnabled,
    navigation,
  ]);
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
            }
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
          <View style={styles.insideWrap}>
            <View style={styles.infoHeader}>
              <View style={styles.infoHeaderInside}>
                <StyledText style={styles.infoText} variant="h3">
                  {isRejectedPose
                    ? isRekogFaceLivenessEnabled
                      ? 'Oops.. Your face was not clear'
                      : "Oops... Pose didn't match"
                    : 'Happy with your photo?'}
                </StyledText>
              </View>
              <FastImage
                resizeMode="contain"
                source={require('@assets/images/common/tooltip-green.webp')}
                style={styles.tooltipIcon}
              />
            </View>
            <Show
              when={!isRekogFaceLivenessEnabled}
              fallback={
                <View style={styles.instructions}>
                  <RekogGuidelines parent="instructions" />
                </View>
              }
            >
              <View style={styles.iosInstructions}>
                <Show when={!isRejectedPose}>
                  <StyledText style={styles.makeSureText}>
                    Make sure your pose is as similar as possible to the
                    original photo
                  </StyledText>
                </Show>
                <View style={styles.infoImageWrap}>
                  <FastImage
                    style={styles.infoImage1}
                    source={{
                      uri: data ?? '',
                    }}
                  />
                  <View
                    style={[
                      styles.userImageWrapper,
                      {
                        borderColor: isRejectedPose
                          ? colors.semantics.cinnamonRed
                          : colors.background.tidalGreen,
                      },
                    ]}
                  >
                    <FastImage
                      style={styles.infoImage2}
                      source={{
                        uri: isRejectedPose
                          ? profile?.poseChallengeLog.url
                          : photoPath,
                      }}
                    />
                    <View style={styles.userImageBg} />
                    {isRejectedPose ? (
                      <FastImage
                        source={require('@images/profile-verification-screen/warning.webp')}
                        style={styles.warning}
                      />
                    ) : null}
                  </View>
                </View>
              </View>
            </Show>
          </View>
          <View style={styles.instructionNoteWrap}>
            <View style={styles.instructionWrapper}>
              <Show when={isRejectedPose}>
                <FastImage
                  resizeMode="contain"
                  source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
                  style={styles.instructionImage}
                />
              </Show>
              <View>
                <StyledText variant="h4">
                  {instructionsToRender.header}
                </StyledText>
                {(initData?.isRekogFaceLivenessEnabled
                  ? initData?.profileVerificationPlaceholder.livenessData
                      .verificationChecklist ?? []
                  : instructionsToRender.instructions
                ).map((item) => (
                  <StyledText
                    key={item}
                    style={styles.bulletItem}
                    variant="b2-m"
                  >
                    {`\u2022 ${item}`}
                  </StyledText>
                ))}
                <Pressable
                  style={styles.policyWrapper}
                  onPress={openPrivacyPolicy}
                >
                  <StyledText style={styles.viewPrivacyPolicy} variant="b2-m">
                    View privacy policy
                  </StyledText>
                  <ArrowIcon
                    color={colors.primary.yaleBlue}
                    size={dimensions[3]}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
        <View style={styles.buttonWrapper}>
          <BaseButton
            icon={
              isRejectedPose ? (
                <RestoreIcon color={colors.common.white} />
              ) : (
                <UploadIcon color={colors.common.white} />
              )
            }
            label={
              isRejectedPose
                ? isRekogFaceLivenessEnabled
                  ? 'Try again'
                  : 'Retake my photo'
                : 'Submit for verification'
            }
            onPress={onSubmit}
          />
          <Show when={!isRejectedPose}>
            <View style={styles.retake}>
              <TextButton
                colorScheme="blue"
                icon={<RestoreIcon color={colors.primary.yaleBlue} size={14} />}
                iconPosition={'left'}
                label="Retake my photo"
                onPress={() => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.VerificationScreen,
                    eventName: 'Retake my photo',
                    properties: { isRekogFaceLivenessEnabled },
                  });
                  navigation.replace('PoseCameraVerification');
                }}
              />
            </View>
          </Show>
        </View>
      </View>
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={loading}
      >
        <LoadingModal text="Submitting for verification" />
      </ModalWrapper>
      <ModalWrapper
        transparent
        animationType="fade"
        visible={nudgeModalVisible}
      >
        <VerifyNudgeModal
          onClose={() => setNudgeModalVisible(false)}
          onSubmit={retakePhoto}
        />
      </ModalWrapper>
    </ScreenFrame>
  );
};

export default PhotoConfirmationScreen;
