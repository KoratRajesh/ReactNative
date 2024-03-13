import {
  BaseButton,
  ForwardIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  UploadIcon,
} from '@components';
import { Modal, Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { PhotoApprovalModal } from '@navigation/flows/Onboarding/components';
import { useIsFocused } from '@react-navigation/core';
import { useState } from 'react';

const RejectedPhotoWrapper = ({
  canChallenge,
  profilePics,
  onClickUpload,
  onClickChallenge,
  isTooltipVisible,
  isUnread,
  navigateToCSChatRoom,
  onPressIncognito,
}: Props) => {
  const { bottom } = useSafeAreaInsets();

  const { data } = useFetchInitData({
    select: (data) => ({
      isIncognitoEnabled: data.isIncognitoEnabled,
      isMovieTvMusicEnabledInOnboarding: data.isMovieTvMusicEnabledInOnboarding,
    }),
  });

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      incognitoStatus: data.incognitoStatus,
      humanFaceReviewState: data.humanFaceReviewState,
    }),
    notifyOnChangeProps: ['data'],
  });
  const [isModalVisible, setIsModalVisible] = useState(false);
  const isFocused = useIsFocused();
  console.log('isFocused', isFocused, setIsModalVisible);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.cardWrapper}>
          <FastImage
            style={styles.images}
            source={{
              uri: profilePics[0],
            }}
          />
          <FastImage
            source={require('@images/profile-verification-screen/warning.webp')}
            style={styles.warning}
          />
          <StyledText style={styles.statusText} variant="h3">
            {userData?.incognitoStatus
              ? 'Even to browse incognito, you need to add a real photo'
              : profilePics.length === 1
              ? 'Schmooze AI detected that your photo is not human!'
              : 'Schmooze AI detected that your photos are not human!'}
          </StyledText>
          <StyledText style={styles.incognitoStatus} variant="b1-m">
            {userData?.incognitoStatus
              ? 'When you’re incognito, others can see your photo and profile ONLY if you like them first'
              : 'Upload a photo with your face to get matches. It is essential to ensure a safe & genuine dating experience :)'}
          </StyledText>
          <View style={styles.uploadWrapper}>
            <BaseButton
              icon={<UploadIcon />}
              label="Upload your photo"
              onPress={onClickUpload}
            />
          </View>

          <Show when={canChallenge}>
            <View style={styles.divider} />
          </Show>
          <Show when={canChallenge}>
            <View style={styles.challengeWrapper}>
              <View style={styles.challengeInnerWrapper}>
                <FastImage
                  source={require('@images/profile-verification-screen/challenge-icon.webp')}
                  style={styles.challengeIcon}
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
        <Show when={!!data?.isIncognitoEnabled && !userData?.incognitoStatus}>
          <View style={styles.incognitoText}>
            <TextButton
              colorScheme="blue"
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
            <View style={styles.unreadWrapper} />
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

export default RejectedPhotoWrapper;
