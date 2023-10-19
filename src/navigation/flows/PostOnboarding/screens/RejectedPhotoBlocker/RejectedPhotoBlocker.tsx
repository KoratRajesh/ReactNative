import {
  BaseButton,
  ScreenFrame,
  Show,
  StyledText,
  UploadIcon,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useChallengePhotoMutation,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';
import { useEffect, useRef } from 'react';
import { Alert, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import styles from './styles';

const RejectedPhotoBlocker = ({
  onClickChallengeDismiss,
  onClickCustomerSupport,
  onClickUploadCallback,
}) => {
  const URL_MALE =
    'https://res.cloudinary.com/schmooze/image/upload/v1693912021/app-assets/Rectangle_5686_wv496n.jpg';
  const URL_FEMALE =
    'https://res.cloudinary.com/schmooze/image/upload/v1693912023/app-assets/IMG20221009154256_rf5aix.jpg';
  const navigateToCSChatRoom = () => {
    // navigat
    // navigation.navigate('');
    // navigation.navigate('ChatMessages', {
    //   screen: 'CSChatMessagesList',
    // });
    onClickCustomerSupport();
  };

  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.RejectedFaceBlocker,
      eventName,
    });
  };

  useEffect(() => {
    logEvent('Appeared');
  }, []);

  const { data: user } = useUserDetailsQuery();

  const { data } = useFetchInitData();

  const client = useQueryClient();
  const canChallenge = user?.humanFaceReviewState === 'PARTIAL_HUMAN_FACE';

  const { bottom } = useSafeAreaInsets();

  const { mutateAsync } = useChallengePhotoMutation({});

  const canGoBackRef = useRef(false);

  // useEffect(
  //   () =>
  //     navigation.addListener('beforeRemove', (e) => {
  //       // Prevent default behavior of leaving the screen

  //       if (
  //         (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') &&
  //         !canGoBackRef.current
  //       )
  //         e.preventDefault();

  //       // Prompt the user before leaving the screen
  //     }),
  //   [navigation]
  // );

  const onClickChallenge = () => {
    Alert.alert(
      'You are challenging the profile photo',
      'Our team will review the photo and get back to you soon',
      [
        {
          text: 'Cancel',
          onPress: () => {
            logEvent('Challenge Cancel Button');
            console.log('cancel');
          },
        },
        {
          text: 'Confirm',
          onPress: async () => {
            await mutateAsync({});
            logEvent('Challenge Confirm Button');
            client.setQueryData(
              QueryKeyGenerator.SelfUser(),
              (prev: UserProfile) => {
                return {
                  ...prev,
                  humanFaceReviewState: 'UNDER_REVIEW',
                };
              }
            );
            canGoBackRef.current = true;
            onClickChallengeDismiss();
            // navigation.navigate('Schmoozer', {
            //   profilePic: profilePics[0],
            // });
          },
        },
      ]
    );
  };

  const onClickUpload = () => {
    logEvent('Upload your photo');
    // onClickUploadPhoto();
    // navigation.goBack();
    // navigation.navigate('UserProfile', {
    //   screen: 'UserProfileEdit',
    // });
    onClickUploadCallback();
  };

  return (
    <ScreenFrame>
      <View
        style={{ flex: 1, alignContent: 'center', justifyContent: 'center' }}
      >
        <View style={styles.cardWrapper}>
          <FastImage
            source={{
              uri: user?.userMedia[0].photoUrl,
            }}
            style={{
              borderRadius: borderRadii['full'],
              height: 160,
              width: 160,
            }}
          />
          <FastImage
            source={require('@images/profile-verification-screen/warning.webp')}
            style={styles.warningIcon}
          />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            {user?.userMedia.length === 1
              ? 'Your photo doesn’t follow Schmooze Guidelines'
              : `Your photos don't follow Schmooze Guidelines`}
          </StyledText>
          <StyledText
            variant="b1-m"
            style={{
              textAlign: 'center',
            }}
          >
            Upload a photo of your real face! Help us keep Schmooze safe &
            authentic!
          </StyledText>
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
          <View style={styles.countContainer}>
            <View style={{ flexDirection: 'row' }}>
              <FastImage
                source={{ uri: URL_MALE }}
                style={[
                  styles.avatar,
                  {
                    position: 'relative',
                    left: 7,
                    borderColor: colors.paleBlue,
                  },
                ]}
              />
              <FastImage
                source={{ uri: URL_FEMALE }}
                style={[
                  styles.avatar,
                  {
                    borderColor: colors.paleBlue,
                  },
                ]}
              />
            </View>
            <StyledText variant="c1-m">
              {data?.matchUserCount} schmoozers won rewards today
            </StyledText>
          </View>
          <Show when={canChallenge}>
            <View
              style={{
                height: 1.2,
                width: '100%',
                marginTop: 16,
                backgroundColor: colors.dividerColor,
              }}
            />
          </Show>
          <Show when={canChallenge}>
            <View
              style={{
                marginTop: 16,
                backgroundColor: colors.blueL5,
                width: '100%',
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
                  backgroundColor: colors.chillGrey4,
                }}
              />
              <Pressable onPress={onClickChallenge}>
                <StyledText
                  variant="b1-m"
                  style={{
                    alignSelf: 'center',
                    paddingVertical: 12,
                    color: colors.blueTypo,
                  }}
                >
                  Challenge
                </StyledText>
              </Pressable>
            </View>
          </Show>
        </View>
        <Pressable
          style={[styles.csButton, { bottom: dimensions[3] + bottom }]}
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
        </Pressable>
      </View>
    </ScreenFrame>
  );
};

export default RejectedPhotoBlocker;
