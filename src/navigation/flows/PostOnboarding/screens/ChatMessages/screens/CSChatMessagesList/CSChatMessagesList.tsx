import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';

import { ScreenFrame, Show } from '@components';
import { InputBox, MessageList } from './components';
import { KeyboardAdjustableFrame, MessagesPageHeader } from '../../components';

import { useAppAssets, useCSChatRoomIdQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useUpdateLastReadTimeMutation } from '@hooks';

const CSChatMessagesListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[14], top),
  };

  const { mutate } = useUpdateLastReadTimeMutation();

  const navigateToPrevScreen = () => {
    if (chatRoomId)
      mutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: true,
      });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToEditProfile = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { openCompletetionModal: true },
    });
  };

  const navigateToVerifyProfile = () => {
    navigation.navigate('ProfileVerification', {
      screen: 'PoseVerificationInstructions',
    });
  };

  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const { data: booUri } = useAppAssets({
    select: (data) => data.other['schmooze-boo'],
  });

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <MessagesPageHeader
            avatarUrl={booUri ?? ''}
            name="Schmooze Support"
            onBackPress={navigateToPrevScreen}
          />
        </View>
        <KeyboardAdjustableFrame style={styles.keyboardFrame}>
          <FastImage
            source={require('@images/common/doodle-black.webp')}
            style={{
              position: 'absolute',
              bottom: 66,
              left: 0,
              right: 0,
              width: '100%',
              top: 0,
              opacity: 0.06,
            }}
          />
          <Show
            fallback={<View style={styles.listFallback} />}
            when={!!chatRoomId}
          >
            <MessageList
              chatRoomId={chatRoomId!}
              navigateToEditProfile={navigateToEditProfile}
              navigateToVerifyProfile={navigateToVerifyProfile}
            />
          </Show>
          <InputBox chatRoomId={chatRoomId} />
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

export default CSChatMessagesListScreen;
