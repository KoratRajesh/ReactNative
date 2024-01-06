import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { BottomSheetProvider, ScreenFrame, Show } from '@components';

import { useCSChatRoomIdQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useUpdateLastReadTimeMutation } from '@hooks';
import {
  KeyboardAdjustableFrame,
  MessagesPageHeader,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import {
  InputBox,
  MessageList,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/CSChatMessagesList/components';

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
      <BottomSheetProvider>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <MessagesPageHeader
              name="Schmooze boo"
              avatarUrl={
                'https://vormir.schmooze.tech/app-assets/other/schmooze-boo.webp'
              }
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
              <MessageList chatRoomId={chatRoomId!} />
            </Show>
            <InputBox chatRoomId={chatRoomId} />
          </KeyboardAdjustableFrame>
        </View>
      </BottomSheetProvider>
    </ScreenFrame>
  );
};

export default CSChatMessagesListScreen;
