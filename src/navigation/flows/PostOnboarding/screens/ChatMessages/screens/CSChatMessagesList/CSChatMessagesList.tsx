import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ScreenFrame, Show } from '@components';
import { InputBox, MessageList } from './components';
import { KeyboardAdjustableFrame, MessagesPageHeader } from '../../components';

import { useCSChatRoomIdQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useUpdateLastReadTimeMutation } from '@hooks';

const MIN_BOTTOM_PADDING = dimensions[5];

const CSChatMessagesListScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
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

  const { data: chatRoomId } = useCSChatRoomIdQuery();

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <MessagesPageHeader
            avatarUrl={require('@images/common/schmooze-boo.webp')}
            isDeleted={false}
            name="Schmooze boo"
            onBackPress={navigateToPrevScreen}
          />
        </View>
        <KeyboardAdjustableFrame style={styles.keyboardFrame}>
          <Image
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
            <MessageList chatRoomId={chatRoomId!} />
          </Show>
          <InputBox chatRoomId={chatRoomId} />
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

export default CSChatMessagesListScreen;
