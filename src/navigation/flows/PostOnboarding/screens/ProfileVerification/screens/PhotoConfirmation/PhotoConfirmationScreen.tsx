import {
  BaseButton,
  CrossIcon,
  RestoreIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  TopNavIconButton,
  UploadIcon,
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
import { convertBase100ToHex, QueryKeyGenerator } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { useState } from 'react';
import { Alert, FlatList, Linking, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useCameraPermission } from 'react-native-vision-camera';

import styles from './styles';
import { Props } from './types';
import { VerifyNudgeModal } from './components';

const PhotoConfirmationScreen = ({ navigation, route }: Props) => {
  const authToken = useAuth((auth) => auth.token);
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { data: profile } = useUserDetailsQuery();
  const { hasPermission, requestPermission } = useCameraPermission();
  const { data: msUploadSources } = useFetchInitData({
    select: (data) => data.msUploadSources,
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

  const instructions = [
    'Show your face clearly',
    'Match the pose perfectly',
    'No sunglasses, caps, and masks',
    `Ensure your face matches one of the \n  photos in your profile`,
  ];

  const renderBulletList = ({ item }) => {
    return (
      <StyledText
        style={styles.bulletItem}
        variant="b2-m"
      >{`\u2022 ${item}`}</StyledText>
    );
  };

  const onSubmit = async () => {
    const uploadToMsServer = msUploadSources
      ? msUploadSources['poseVerification']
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

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            icon={<CrossIcon color={colors.blueTypo} size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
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
              borderRadius: 12,
            }}
          />
          <FastImage
            source={{
              uri: isRejectedPose ? profile?.poseChallengeLog.url : photoPath,
            }}
            style={{
              width: '50%',
              aspectRatio: 0.75,
              borderRadius: 12,
              borderWidth: 2.4,
              borderColor: colors.tidalGreen,
            }}
          >
            {isRejectedPose ? (
              <FastImage
                source={require('@images/profile-verification-screen/warning.webp')}
                style={{
                  width: 20,
                  height: 20,
                  position: 'absolute',
                  bottom: 8,
                  right: 8,
                }}
              />
            ) : null}
          </FastImage>
        </View>
        <View style={styles.instructionWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
            style={styles.instructionImage}
          />
          <View>
            <StyledText variant="h4">
              Successful verification checklist
            </StyledText>
            <FlatList data={instructions} renderItem={renderBulletList} />
          </View>
        </View>
        <View
          style={[
            {
              width: '100%',

              marginTop: dimensions[4],
            },

            {
              position: 'absolute',
              bottom: 0,
              alignSelf: 'center',
              marginBottom: dimensions[8],
            },
          ]}
        >
          <BaseButton
            icon={
              isRejectedPose ? (
                <FastImage
                  source={require('@images/profile-verification-screen/retry-icon.webp')}
                  style={{
                    height: 16,
                    width: 16,
                  }}
                />
              ) : (
                <UploadIcon color={colors.white} />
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
        <Pressable
          style={{
            height: '100%',
            width: '100%',
            backgroundColor: colors.black + convertBase100ToHex(80),
            flexDirection: 'column',
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={{
              height: 80,
              width: 80,
              alignSelf: 'center',
            }}
          />
          <StyledText
            variant="h3"
            style={{
              color: colors.white,
            }}
          >
            Submitting for verification
          </StyledText>
        </Pressable>
      </Modal>
      <Modal transparent animationType="fade" visible={nudgeModalVisible}>
        <VerifyNudgeModal onClose={() => setNudgeModalVisible(false)} />
      </Modal>
    </ScreenFrame>
  );
};

export default PhotoConfirmationScreen;
