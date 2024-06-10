import { useState, useMemo, useEffect } from 'react';
import {
  BaseButton,
  BackWithShaftIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  TopNavIconButton,
  UploadIcon,
  OutlinedText,
  ArrowIcon,
  LoadingModal,
  RestoreIcon,
} from '@components';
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
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';
import { Alert, FlatList, Linking, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useCameraPermission } from 'react-native-vision-camera';

import styles from './styles';
import { Props } from './types';
import { VerifyNudgeModal } from './components';

const reviewInstructions = [
  'Schmooze will compare this photo with\n   your profile photo',
  `We’ll keep your photo and scans to verify\n  your photos in the future`,
];

const instructions = [
  'Your face must be clearly visible',
  'You must be copying the pose exactly,\n   including the hand gesture',
  'Ensure your face matches one of the\n   photos in your profile',
];

const PhotoConfirmationScreen = ({ navigation, route }: Props) => {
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
  const client = useQueryClient();
  const { data } = useVerificationPoseQuery({});
  const { photoPath, isRejectedPose } = route.params;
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

  const renderBulletList = ({ item }) => {
    return (
      <StyledText
        style={styles.bulletItem}
        variant="b2-m"
      >{`\u2022 ${item}`}</StyledText>
    );
  };

  const onSubmit = async () => {
    const uploadToMsServer = initData
      ? initData.msUploadSources.poseVerification
      : false;
    if (!authToken) return;
    if (isRejectedPose) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Retake my photo',
        properties: {
          rejected: true,
        },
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
          navigation.replace('PoseCameraVerification');
        }
      } else {
        navigation.replace('PoseCameraVerification');
      }
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Submit for Verification',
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
      });
      const response = await mutateAsync({
        upload_id: data.upload_id ?? '',
        url_meta: data.url_meta ?? '',
        uploadToMsServer: data.uploadedFrom == 'media-server',
      });
      setLoading(false);
      AnalyticsManager.logEvent({
        eventType: EventEnum.VerificationScreen,
        eventName: 'Verification Process Completed',
      });
      const { routes } = navigation.getState();
      if (!profile?.shouldForceVerify) {
        console.log({ shouldslsd: profile?.shouldForceVerify });
        navigation.pop();
        if (routes.length > 1) {
          navigation.pop();
        }
      } else {
        navigation.replace('UserProfile', {
          screen: 'UserProfileEdit',
          params: {},
        });
      }
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          showVerificationModal: true,
        };
      });
      if (
        response.data.pose_challenge_log.pose_challenge_state === 'REJECTED'
      ) {
        client.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (prev: UserProfile) => {
            return {
              ...prev,
              showVerificationModal: true,
            };
          }
        );
      } else if (response.data.profile_verification_state === 'VERIFIED') {
        client.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (prev: UserProfile) => {
            return {
              ...prev,
              showVerificationModal: true,
            };
          }
        );
      }
    }
  };

  const retakePhoto = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerificationScreen,
      eventName: 'Retake my photo',
    });
    navigation.replace('PoseCameraVerification');
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        if (!initData?.userConfig.verifyNudgeModalShown && canShowNudgeNodal) {
          e.preventDefault();
          setNudgeModalVisible(true);
          return;
        }
      }
    });
    return listener;
  }, [
    canShowNudgeNodal,
    initData?.userConfig.verifyNudgeModalShown,
    navigation,
  ]);
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                size={dimensions[4]}
              />
            }
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>Photo Verification</OutlinedText>
        </View>

        <FastImage
          resizeMode="contain"
          source={
            isRejectedPose
              ? require('@images/profile-verification-screen/rejected-pose-tooltip.webp')
              : require('@images/profile-verification-screen/confirm-image-tooltip.webp')
          }
          style={{
            width: '80%',
            height: 60,
          }}
        />
        <Show when={!isRejectedPose}>
          <StyledText
            style={{
              textAlign: 'center',
            }}
          >
            Make sure your pose is as similar as possible to the original photo
          </StyledText>
        </Show>
        <View
          style={{
            flexDirection: 'row',
            gap: dimensions[4],
            paddingHorizontal: 20,
          }}
        >
          <FastImage
            source={{
              uri: data ?? '',
            }}
            style={{
              width: '50%',
              aspectRatio: 0.75,
              borderRadius: 16,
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
              source={{
                uri: isRejectedPose ? profile?.poseChallengeLog.url : photoPath,
              }}
              style={{
                flex: 1,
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
        <View style={styles.instructionWrapper}>
          <Show when={isRejectedPose}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
              style={styles.instructionImage}
            />
          </Show>
          <View>
            <StyledText variant="h4">{instructionsToRender.header}</StyledText>
            <FlatList
              data={instructionsToRender.instructions}
              renderItem={renderBulletList}
            />
            <Pressable style={styles.policyWrapper} onPress={openPrivacyPolicy}>
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b2-m"
              >
                View privacy policy
              </StyledText>
              <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            </Pressable>
          </View>
        </View>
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
              isRejectedPose ? 'Retake my photo' : 'Submit for verification'
            }
            onPress={onSubmit}
          />
          <Show when={!isRejectedPose}>
            <View
              style={{
                alignSelf: 'center',
                marginTop: 8,
              }}
            >
              <TextButton
                colorScheme="blue"
                icon={<RestoreIcon />}
                iconPosition={'right'}
                label="Retake my photo"
                onPress={() => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.VerificationScreen,
                    eventName: 'Retake my photo',
                  });
                  navigation.replace('PoseCameraVerification');
                }}
              />
            </View>
          </Show>
        </View>
      </View>
      <Modal transparent animationType="fade" visible={loading}>
        <LoadingModal text="Submitting for verification" />
      </Modal>
      <Modal transparent animationType="fade" visible={nudgeModalVisible}>
        <VerifyNudgeModal
          onClose={() => setNudgeModalVisible(false)}
          onSubmit={retakePhoto}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default PhotoConfirmationScreen;
