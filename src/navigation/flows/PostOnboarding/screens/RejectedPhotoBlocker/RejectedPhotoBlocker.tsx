import {
  BaseButton,
  ForwardIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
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
import { Props } from './types';

const RejectedPhotoBlocker = ({
  onClickChallengeDismiss,
  onClickCustomerSupport,
  onClickUploadCallback,
  onClickIncognitoCallback,
}: Props) => {
  const { data: isIncognitoEnabled } = useFetchInitData({
    select: (data) => data.isIncognitoEnabled,
  });
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });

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
            {incognitoStatus
              ? 'Even to browse incognito, you need to add a real photo'
              : user?.userMedia.length === 1
              ? 'Schmooze AI detected that your photo is not human!'
              : 'Schmooze AI detected that your photos are not human!'}
          </StyledText>
          <StyledText
            variant="b1-m"
            style={{
              textAlign: 'center',
            }}
          >
            {incognitoStatus
              ? 'When you’re incognito, others can see your photo and profile ONLY if you like them first'
              : 'Upload a photo with your face to get matches. It is essential to ensure a safe & genuine dating experience :)'}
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

          <Show when={canChallenge}>
            <View
              style={{
                height: 1.2,
                width: '100%',
                marginTop: 16,
                backgroundColor: colors._newColors.divider.dividerBlueDiv,
              }}
            />
          </Show>
          <Show when={canChallenge}>
            <View
              style={{
                marginTop: 16,
                backgroundColor: colors._newColors.others.blueL5,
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
                  backgroundColor: colors._newColors.monoVariants.chillGrey_4,
                }}
              />
              <Pressable onPress={onClickChallenge}>
                <StyledText
                  variant="b1-m"
                  style={{
                    alignSelf: 'center',
                    paddingVertical: 12,
                    color: colors._newColors.primary.yaleBlue,
                  }}
                >
                  Challenge
                </StyledText>
              </Pressable>
            </View>
          </Show>
        </View>
        <Show when={!!isIncognitoEnabled && !incognitoStatus}>
          <View style={styles.incognitoText}>
            <TextButton
              colorScheme="blue"
              icon={<ForwardIcon size={dimensions[2]} />}
              label="I don’t want everyone to see me"
              size="lg"
              onPress={onClickIncognitoCallback}
            />
          </View>
        </Show>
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
