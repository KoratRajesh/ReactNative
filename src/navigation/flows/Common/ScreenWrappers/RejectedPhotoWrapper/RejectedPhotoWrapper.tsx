import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ForwardIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  UploadIcon,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useCSChatRoomIdQuery,
  useChallengePhotoMutation,
  useFetchInitData,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, View } from 'react-native';
import {
  PhotoAssistantModal,
  UploadingOptionsModal,
} from '../PhotoUploadWrapper/components';

import FastImage from '@d11/react-native-fast-image';
import { PhotoApprovalModal } from '@navigation/flows/Onboarding/components';
import { useProfileProgress } from '@navigation/flows/Onboarding/hooks';
import { useQueryClient } from '@providers';
import firestore from '@react-native-firebase/firestore';
import { useIsFocused } from '@react-navigation/native';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';
import styles from './styles';
import { Props } from './types';
const photoGuideLines = {
  heading: ':no_entry_sign: Avoid photos like these',
  guides: [
    {
      title: 'No AI generated or Fake photos',
      image_url:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/ai-generated-photo.png',
    },
    {
      title: 'Don’t hide your face ',
      image_url:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/face-hidden-photo.png',
    },
    {
      title: 'Avoid photos taken in low light',
      image_url:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/low-light-photo.png',
    },
  ],
};
export const rejectedMessageText = `Hey Schmoozer!

As Schmooze is a dating app, it is mandatory to upload a photo showing your face clearly to continue.

Why is this important?

👆🏼To ensure an authentic & safe dating experience for everyone

🤕 Users don't feel safe matching with people hiding their face

🚫 Users consider profiles without a clear photo as fake or scam and report them to be banned

Love,
Schmooze Boo`;

const RejectedPhotoUploadScreen = ({
  canChallenge,
  profilePics,
  navigateToCSChat,
  navigateToNextScreen,
  navigatePhotoUplaod,
  onCameraPress,
  onGalleryPress,
  setOperation,
}: Props) => {
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      isIncognitoEnabled: data.isIncognitoEnabled,
      isMovieTvMusicEnabledInOnboarding: data.isMovieTvMusicEnabledInOnboarding,
    }),
  });
  const isFocused = useIsFocused();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const firstPlusClickRef = useRef(true);

  const optionsBottomSheetRef = useRef<BottomSheetRef>(null);
  const photoAssistantModalRef = useRef<BottomModalRef>(null);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      incognitoStatus: data.incognitoStatus,
      humanFaceReviewState: data.humanFaceReviewState,
      flowName: data?.flowName,
    }),
    notifyOnChangeProps: ['data'],
  });
  const { data: welcomeData } = useWelcomeApiQuery();
  const navigateToCSChatRoom = () => {
    navigateToCSChat(rejectedMessageText);
    // logEvent('Schmooze boo Button');
  };

  const queryClient = useQueryClient();

  const { mutateAsync } = useChallengePhotoMutation({});
  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const logEvent = useCallback(
    (eventName: string, customProperties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventName: eventName,
        eventType: EventEnum.RejectedFaceBlocker,
        properties: {
          ...(customProperties ?? {}),
          flow: 'onboarding',
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
        },
      });
    },
    [userData?.flowName, welcomeData?.onboardingFlowInit]
  );

  useEffect(() => {
    logEvent('Appeared');
  }, [logEvent]);
  useCSChatRoomIdQuery();

  const onClickChallenge = () => {
    logEvent('Challenge Button');
    Alert.alert(
      'You are challenging the profile photo',
      'Our team will review the photo and get back to you soon',
      [
        {
          text: 'Cancel',
          onPress: () => {
            // logEvent('Challenge Cancel Button');
          },
        },
        {
          text: 'Confirm',
          onPress: async () => {
            await mutateAsync({});
            logEvent('Challenge Confirm Button');
            navigateToNextScreen(profilePics[0]);
            increaseProgress();
          },
        },
      ]
    );
  };
  const marchForward = useCallback(() => {
    setIsModalVisible(false);
    navigateToNextScreen(profilePics[0]);
    // if (initData?.isMovieTvMusicEnabledInOnboarding) {
    //   navigation.replace('WatchlistPreferences');
    // } else {
    //   navigation.replace('Schmoozer', {
    //     profilePic: profilePics[0],
    //   });
    // }
  }, [navigateToNextScreen, profilePics]);

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${userData?.userId ?? 0}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();
      if (!data) return;
      const humanFaceReviewState = data['human_face_review_state'];
      if (
        humanFaceReviewState === 'APPROVED' &&
        humanFaceReviewState != userData?.humanFaceReviewState
      ) {
        queryClient.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (prev: UserProfile) => {
            return {
              ...prev,
              humanFaceReviewState: 'APPROVED',
            };
          }
        );
        setIsModalVisible(true);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [queryClient, userData?.humanFaceReviewState, userData?.userId]);

  const onPressPlusButton = () => {
    if (firstPlusClickRef.current) {
      photoAssistantModalRef.current?.present();
      firstPlusClickRef.current = false;
      logEvent('Photo guide appeared');
      return;
    }
    // bottomSheetRef.current?.present();
    optionsBottomSheetRef.current?.present();
    setOperation?.('ADD');
    return;
  };

  const onClickUpload = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPhotoRejected,
      eventName: 'Upload your photo button',
      properties: {
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    // logEvent('Upload your photo');
    photoAssistantModalRef.current?.present();
  };
  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View>
            <View style={styles.cardWrapper}>
              <FastImage
                source={{
                  uri: profilePics[0],
                }}
                style={{
                  borderRadius: borderRadii['full'],
                  height: 120,
                  width: 120,
                }}
              />
              <FastImage
                source={require('@images/profile-verification-screen/warning.webp')}
                style={{
                  position: 'absolute',
                  height: 24,
                  width: 24,
                  top: 108,
                  alignSelf: 'center',
                }}
              />
              <View>
                <StyledText style={{ textAlign: 'center' }} variant="h3">
                  {userData?.incognitoStatus
                    ? 'Even to browse incognito, you need to add a real photo'
                    : 'Your photo was rejected as your face is not clearly visible'}
                </StyledText>
              </View>
              {/* <Show when={(userData?.userId ?? 0) % 2 === 0}>
              <View
                style={{
                  backgroundColor: colors.monoVariants.chillGrey_1,
                  borderRadius: dimensions[2],
                  padding: dimensions[2],
                  gap: dimensions[1],
                  width: '100%',
                }}
              >
                <StyledText
                  variant="b2-b"
                  style={{
                    color: colors.primary.yaleBlue,
                    textAlign: 'center',
                  }}
                >
                  Upload your photos bindass!
                </StyledText>
                <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                  No one can take screenshots of photos or details you add to
                  your profile
                </StyledText>
              </View>
            </Show> */}
              <View style={{ width: '100%' }}>
                <PrimaryButton
                  icon={<UploadIcon color={colors.common.white} />}
                  label="Upload clear photo"
                  onPress={onClickUpload}
                />
              </View>

              <Show when={canChallenge}>
                <View
                  style={{
                    height: 1.2,
                    width: '100%',
                    backgroundColor: colors.divider.dividerBlueDiv,
                  }}
                />
              </Show>
              <Show when={canChallenge}>
                <View
                  style={{
                    backgroundColor: colors.primary.blueShadesBlue_10,
                    width: '100%',
                    marginTop: 16,
                    // width: Dimensions.get('screen').width - 40,
                    borderRadius: dimensions[3],
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: dimensions[3],
                      padding: dimensions[4],
                    }}
                  >
                    <FastImage
                      source={require('@images/profile-verification-screen/challenge-icon.webp')}
                      style={{
                        height: 32,
                        width: 32,
                      }}
                    />
                    <StyledText
                      style={{
                        flex: 1,
                        flexWrap: 'wrap',
                      }}
                    >
                      If you think your face is clearly visible, try challenging
                      our AI
                    </StyledText>
                  </View>
                  <View
                    style={{
                      height: 0.8,
                      width: '100%',
                      backgroundColor: colors.monoVariants.chillGrey_4,
                    }}
                  />
                  <Pressable onPress={onClickChallenge}>
                    <StyledText
                      variant="b1-m"
                      style={{
                        alignSelf: 'center',
                        paddingVertical: 12,
                        color: colors.primary.yaleBlue,
                      }}
                    >
                      Challenge
                    </StyledText>
                  </Pressable>
                </View>
              </Show>
            </View>
            <Show
              fallback={<View style={styles.incognitoText} />}
              when={
                !!initData?.isIncognitoEnabled && !userData?.incognitoStatus
              }
            >
              <View style={styles.incognitoText}>
                <TextButton
                  label="Go to support"
                  size="lg"
                  icon={
                    <ForwardIcon
                      color={colors.primary.yaleBlue}
                      size={dimensions[3]}
                    />
                  }
                  onPress={navigateToCSChatRoom}
                />
              </View>
              <View style={{ height: dimensions[8] }} />
            </Show>
          </View>
          <PhotoGuideLines />
        </View>
        {/* <View style={{flex:1}}/> */}
        <Modal
          transparent
          animationType="fade"
          visible={isFocused ? isModalVisible : false}
        >
          <PhotoApprovalModal onSubmit={marchForward} />
        </Modal>
        <BottomSheet ref={optionsBottomSheetRef}>
          <UploadingOptionsModal
            showAiPhotoOption={false}
            onCameraPress={() => {
              onCameraPress();
              navigatePhotoUplaod();
            }}
            onGalleryPress={() => {
              onGalleryPress();
              navigatePhotoUplaod();
            }}
          />
        </BottomSheet>
        <BottomModal ref={photoAssistantModalRef}>
          <PhotoAssistantModal
            onPress={() => {
              firstPlusClickRef.current = false;
              photoAssistantModalRef.current?.dismiss();
              onPressPlusButton();
            }}
          />
        </BottomModal>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default RejectedPhotoUploadScreen;
const PhotoGuideLines = () => {
  return (
    <View
      style={{
        backgroundColor: colors.background.white,
        padding: dimensions[4],
        paddingBottom: 0,
        marginHorizontal: dimensions[4],
        borderRadius: borderRadii.md,
      }}
    >
      <StyledText style={{ textAlign: 'center' }} variant="h4">
        🚫 Avoid photos like these
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        {photoGuideLines.guides.map((guide, index) => {
          return (
            <View
              key={index}
              style={{
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingVertical: dimensions[4],
                width: 92,
              }}
            >
              <FastImage
                resizeMode="cover"
                source={{ uri: guide.image_url }}
                style={{
                  width: '100%',
                  height: 116,
                  marginBottom: dimensions[2],
                  borderRadius: borderRadii.xs,
                }}
              />
              <StyledText style={{ textAlign: 'center' }} variant="c1-m">
                {guide.title}
              </StyledText>
            </View>
          );
        })}
      </View>
    </View>
  );
};
