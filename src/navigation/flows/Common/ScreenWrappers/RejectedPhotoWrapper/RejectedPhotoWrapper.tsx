import {
  useChallengePhotoMutation,
  useCSChatRoomIdQuery,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, Modal, Pressable, View } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { Props } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { useIsFocused } from '@react-navigation/native';
import {
  BaseButton,
  ForwardIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  UploadIcon,
} from '@components';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfileProgress } from '@navigation/flows/Onboarding/hooks';
import { PhotoApprovalModal } from '@navigation/flows/Onboarding/components';

const RejectedPhotoUploadScreen = ({
  canChallenge,
  profilePics,
  navigateToCSChat,
  navigateToIncognito,
  navigateToNextScreen,
  navigateBack,
}: Props) => {
  const { bottom } = useSafeAreaInsets();
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      isIncognitoEnabled: data.isIncognitoEnabled,
      isMovieTvMusicEnabledInOnboarding: data.isMovieTvMusicEnabledInOnboarding,
    }),
  });
  const isFocused = useIsFocused();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      incognitoStatus: data.incognitoStatus,
      humanFaceReviewState: data.humanFaceReviewState,
    }),
    notifyOnChangeProps: ['data'],
  });
  const navigateToCSChatRoom = () => {
    setIsUnread(false);
    setIsTooltipVisible(false);
    navigateToCSChat(profilePics[0]);
    // logEvent('Schmooze boo Button');
  };

  const [isUnread, setIsUnread] = useState(true);

  const [isTooltipVisible, setIsTooltipVisible] = useState(true);

  const queryClient = useQueryClient();

  const { mutateAsync } = useChallengePhotoMutation({});
  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventName: eventName,
      eventType: EventEnum.OnboardingReUpload,
    });
  };

  useCSChatRoomIdQuery();

  const onPressIncognito = () => {
    navigateToIncognito();
    // logEvent('Do not show click');
  };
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

  const onClickUpload = () => {
    logEvent('Upload your photo');
    navigateBack();
  };
  return (
    <ScreenFrame>
      <View
        style={{ flex: 1, alignContent: 'center', justifyContent: 'center' }}
      >
        <View style={styles.cardWrapper}>
          <FastImage
            source={{
              uri: profilePics[0],
            }}
            style={{
              borderRadius: borderRadii['full'],
              height: 160,
              width: 160,
            }}
          />
          <FastImage
            source={require('@images/profile-verification-screen/warning.webp')}
            style={{
              position: 'absolute',
              height: 32,
              width: 32,
              top: 140,
              left: Dimensions.get('screen').width / 2 + 20,
            }}
          />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            {userData?.incognitoStatus
              ? 'Even to browse incognito, you need to add a real photo'
              : 'Your photo was rejected as your face is not clearly visible'}
          </StyledText>
          <StyledText
            variant="b1-m"
            style={{
              textAlign: 'center',
              color: colors.typography.onyx,
            }}
          >
            {userData?.incognitoStatus
              ? 'When you’re incognito, others can see your photo and profile ONLY if you like them first'
              : 'Upload a photo with your face to get matches. It is essential to ensure a safe & genuine dating experience :)'}
          </StyledText>
          <View
            style={{
              backgroundColor: colors.monoVariants.chillGrey_1,
              borderRadius: dimensions[2],
              padding: dimensions[2],
            }}
          />
          <View
            style={{
              width: '100%',
              marginTop: 16,
            }}
          >
            <BaseButton
              icon={<UploadIcon />}
              label="Upload your photo"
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
                  If you think your face is clearly visible, try challenging our
                  AI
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
          when={!!initData?.isIncognitoEnabled && !userData?.incognitoStatus}
        >
          <View style={styles.incognitoText}>
            <TextButton
              icon={<ForwardIcon size={dimensions[2]} />}
              label="I don’t want everyone to see me"
              size="lg"
              onPress={onPressIncognito}
            />
          </View>
        </Show>
        <Pressable
          style={{
            aspectRatio: 1 / 1,

            bottom: dimensions[3] + bottom,
            elevation: 10,

            height: dimensions[13],
            position: 'absolute',
            right: dimensions[3],
          }}
          onPress={navigateToCSChatRoom}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/Onboarding/boo-bubble-white.webp')}
            style={{
              flex: 1,
              height: dimensions[16],
            }}
          />
          <Show when={isUnread}>
            <View
              style={{
                position: 'absolute',
                backgroundColor: colors.semantics.cinnamonRed,
                borderWidth: 1.2,
                borderColor: colors.common.white,
                height: dimensions[3],
                width: dimensions[3],
                borderRadius: borderRadii['full'],
                top: dimensions[1.5],
                right: dimensions[1.5],
              }}
            />
          </Show>
        </Pressable>
        <Show when={isTooltipVisible}>
          <FastImage
            resizeMode="contain"
            source={require('@images/Onboarding/talk-to-us-tooltip.webp')}
            style={{
              width: 100,
              height: 50,
              position: 'absolute',
              bottom: dimensions[3] + bottom,
              right: 68,
            }}
          />
        </Show>
      </View>
      <Modal
        transparent
        animationType="fade"
        visible={isFocused ? isModalVisible : false}
      >
        <PhotoApprovalModal onSubmit={marchForward} />
      </Modal>
    </ScreenFrame>
  );
};

export default RejectedPhotoUploadScreen;
