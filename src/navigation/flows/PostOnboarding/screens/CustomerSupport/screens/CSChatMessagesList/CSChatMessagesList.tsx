import { ScreenFrame, Show } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { dimensions } from '@foundation';
import {
  useAppAssets,
  useCSChatRoomIdQuery,
  useCreateTicketLocalCache,
  useCsChatRoomDetailsQuery,
  useUpdateLastReadTimeMutation,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  KeyboardAdjustableFrame,
  MessagesPageHeader,
} from '../../../ChatMessages/components';
import { InputBox, MessageList } from './components';
import styles from './styles';
import type { Props } from './types';

const CSChatMessagesListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[14], top),
  };
  const { data: createTicketLocalCache } = useCreateTicketLocalCache();
  const queryClient = useQueryClient();

  const { mutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<number | null>(null);
  const navigateToPrevScreen = () => {
    if (chatRoomId) {
      if (seenMutationtimeout.current) {
        clearTimeout(seenMutationtimeout.current);
      }
      seenMutationtimeout.current = setTimeout(() => {
        mutate({
          chatRoomId: chatRoomId,
          isCustomerSupport: true,
        });
      }, 500);
    }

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
  const hasOpenTickets = useMemo(() => {
    if (!chatRoomDetails) return false;
    if (!chatRoomDetails.queryStatus) return false;
    return chatRoomDetails.queryStatus !== 'RESOLVED';
  }, [chatRoomDetails]);

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      queryClient.removeQueries({
        exact: true,
        queryKey: QueryKeyGenerator.CreateTicketLocalCache(),
      });
    });
    return navListener;
  }, [navigation, queryClient]);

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
            style={styles.doodle}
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
          <Show when={hasOpenTickets || !!createTicketLocalCache?.payload}>
            <InputBox chatRoomId={chatRoomId} />
          </Show>
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

export default CSChatMessagesListScreen;
