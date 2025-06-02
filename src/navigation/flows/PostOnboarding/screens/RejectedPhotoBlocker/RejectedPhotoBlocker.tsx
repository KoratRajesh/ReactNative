import { Alert, Dimensions, Pressable, View } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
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
import { useEffect, useRef } from 'react';

import { ExtraQuestion } from '@navigation/flows/Common/ScreenWrappers/RejectedPhotoWrapper/components';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import styles from './styles';
import { useQueryClient } from '@providers';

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
      properties: { flow: 'post-onboarding' },
    });
  };

  useEffect(() => {
    logEvent('Appeared');
  }, []);

  const { data: user } = useUserDetailsQuery();

  const client = useQueryClient();
  const canChallenge = user?.humanFaceReviewState === 'PARTIAL_HUMAN_FACE';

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
      <View style={{ paddingTop: 60, marginBottom: 40 }}>
        <View style={styles.cardWrapper}>
          <FastImage
            source={{
              uri: user?.userMedia[0].photoUrl ?? '',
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
              top: 110,
              left: Dimensions.get('screen').width / 2 + 10,
            }}
          />
          <View style={{ gap: 12 }}>
            <StyledText style={{ textAlign: 'center' }} variant="h3">
              {incognitoStatus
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
              {incognitoStatus
                ? 'When you’re incognito, others can see your photo and profile ONLY if you like them first'
                : 'Please upload a different photo with your face clearly visible to continue.'}
            </StyledText>
          </View>
          {/* <View
            style={{
              backgroundColor: colors.monoVariants.chillGrey_1,
              borderRadius: dimensions[2],
              padding: dimensions[2],
              gap: dimensions[1],
              width: '100%',
            }}
          >
            <StyledText
              style={{ color: colors.primary.yaleBlue, textAlign: 'center' }}
              variant="b2-b"
            >
              Upload your photos bindass!
            </StyledText>
            <StyledText style={{ textAlign: 'center' }} variant="b2-m">
              No one can take screenshots of photos or details you add to your
              profile
            </StyledText>
          </View> */}
          <View
            style={{
              width: '100%',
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
        <Show when={!!isIncognitoEnabled && !incognitoStatus}>
          <View style={styles.incognitoText}>
            <TextButton
              icon={<ForwardIcon size={dimensions[2]} />}
              label="I don’t want everyone to see me"
              size="lg"
              onPress={onClickIncognitoCallback}
            />
          </View>
        </Show>
      </View>
      <View style={{ position: 'absolute', bottom: 32, left: 0, right: 0 }}>
        <ExtraQuestion
          isUnread
          flow="post-onboarding"
          navigateToCSChat={navigateToCSChatRoom}
        />
      </View>
    </ScreenFrame>
  );
};

export default RejectedPhotoBlocker;
