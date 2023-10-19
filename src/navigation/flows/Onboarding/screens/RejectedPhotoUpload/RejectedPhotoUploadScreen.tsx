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
  useCSChatRoomIdQuery,
  useFetchInitData,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfileProgress } from '../../hooks';
import styles from './styles';
import { Props } from './types';

const RejectedPhotoUploadScreen = ({ navigation, route }: Props) => {
  const navigateToCSChatRoom = () => {
    setIsUnread(false);
    // navigat
    // navigation.navigate('');
    navigation.navigate('CustomerSupportChat');
  };
  const { bottom } = useSafeAreaInsets();

  const { data } = useFetchInitData();

  const [isUnread, setIsUnread] = useState(true);

  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const { profilePics, canChallenge } = route.params;

  const { mutateAsync } = useChallengePhotoMutation({});
  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const URL_MALE =
    'https://res.cloudinary.com/schmooze/image/upload/v1693912021/app-assets/Rectangle_5686_wv496n.jpg';
  const URL_FEMALE =
    'https://res.cloudinary.com/schmooze/image/upload/v1693912023/app-assets/IMG20221009154256_rf5aix.jpg';

  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventName: eventName,
      eventType: EventEnum.OnboardingReUpload,
    });
  };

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
            logEvent('Challenge Cancel Button');
          },
        },
        {
          text: 'Confirm',
          onPress: async () => {
            await mutateAsync({});
            logEvent('Challenge Confirm Button');
            navigation.navigate('Schmoozer', {
              profilePic: profilePics[0],
            });
            increaseProgress();
          },
        },
      ]
    );
  };

  useEffect(() => {
    setTimeout(() => {
      setIsTooltipVisible(true);
    }, 5000);
    setTimeout(() => {
      setIsTooltipVisible(false);
    }, 9000);
  }, []);

  const onClickUpload = () => {
    logEvent('Upload your photo');
    navigation.goBack();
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
            {profilePics.length === 1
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
              {data?.matchUserCount} schmoozers getting real matches
            </StyledText>
          </View>
          <Show when={canChallenge}>
            <View
              style={{
                height: 1.2,
                width: '100%',
                backgroundColor: colors.dividerColor,
              }}
            />
          </Show>
          <Show when={canChallenge}>
            <View
              style={{
                backgroundColor: colors.blueL5,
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
                backgroundColor: colors.cinnabarRed,
                borderWidth: 1.2,
                borderColor: colors.white,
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
    </ScreenFrame>
  );
};

export default RejectedPhotoUploadScreen;
