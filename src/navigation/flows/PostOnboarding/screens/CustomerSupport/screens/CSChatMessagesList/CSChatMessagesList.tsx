import { InputBox, MessageList } from './components';
import { ScreenFrame, Show } from '@components';
import {
  useAppAssets,
  useCreateTicketLocalCache,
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
import { useEffect, useMemo } from 'react';
import {
  KeyboardAdjustableFrame,
  MessagesPageHeader,
} from '../../../ChatMessages/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const CSChatMessagesListScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[14], top),
  };
  const { data: createTicketLocalCache } = useCreateTicketLocalCache();
  const queryClient = useQueryClient();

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
  const hasOpenTickets = useMemo(() => {
    if (!chatRoomDetails) return false;
    if (!chatRoomDetails.queryStatus) return false;
    return chatRoomDetails.queryStatus !== 'RESOLVED';
  }, [chatRoomDetails]);

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      console.log('beforeRemove');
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
