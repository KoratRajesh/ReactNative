import { InputBox, MessageList } from './components';
import { ScreenFrame, Show } from '@components';
import {
  useAppAssets,
  useCsChatRoomDetailsQuery,
  useCSChatRoomIdQuery,
} from '@hooks';
import FastImage from 'react-native-fast-image';
import type { Props } from './types';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useMemo } from 'react';
import {
  KeyboardAdjustableFrame,
  MessagesPageHeader,
} from '../../../ChatMessages/components';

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
  const { data: chatRoomDetails } = useCsChatRoomDetailsQuery({
    roomId: chatRoomId ?? '',
  });
  const { data: booUri } = useAppAssets({
    select: (data) => data.other['schmooze-boo-dp'],
  });
  console.log({ cccc: chatRoomDetails?.queryStatus });
  const hasOpenTickets = useMemo(() => {
    if (!chatRoomDetails) return false;
    if (!chatRoomDetails.queryStatus) return false;
    return chatRoomDetails.queryStatus !== 'RESOLVED';
  }, [chatRoomDetails]);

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
          <Show when={hasOpenTickets}>
            <InputBox chatRoomId={chatRoomId} />
          </Show>
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

export default CSChatMessagesListScreen;
