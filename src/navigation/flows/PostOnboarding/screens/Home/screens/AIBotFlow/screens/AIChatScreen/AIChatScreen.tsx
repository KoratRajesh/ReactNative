import {
  ArrowIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  Chip,
  CrossIcon,
  MenuHorizontalIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  TopNavIconButton,
} from '@components';
import { useAIChatRoomDetailsQuery } from '@hooks';
import {
  Bubble,
  KeyboardAdjustableFrame,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { useBothUserDetails } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/hooks';
import { ChatRoomUser } from '@types';
import { FlatList, Keyboard, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MessageList,
  MoreOptionsBottomSheet,
  PersonaSelectionSheet,
} from './components';
import { useEffect, useRef, useState } from 'react';
import styles from './styles';
import { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { InputBox } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components';
import LottieView from 'lottie-react-native';

const AIChatScreen = ({ navigation }: Props) => {
  const chatRoomId = 'TXE01nmEj1t2ya4f2qxo';
  const { top } = useSafeAreaInsets();
  const onPressBack = () => {
    navigation.goBack();
  };

  const { data } = useAIChatRoomDetailsQuery({ roomId: chatRoomId });

  const listRef = useRef<FlatList>(null);

  const { selfData, userList } = useBothUserDetails(chatRoomId);
  console.log(userList);
  const otherChatroomUser = userList?.filter(
    (user) => user.userId !== selfData?.userId
  ) as ChatRoomUser[];
  const otherUserData =
    otherChatroomUser && otherChatroomUser.length > 0
      ? otherChatroomUser[0]
      : null;
  // const selfUserData = userList?.filter(
  //   (user) => user.userId === selfData?.userId
  // ) as ChatRoomUser[];
  const bottomModalRef = useRef<BottomModalRef>(null);
  const personaSelectionSheetRef = useRef<BottomSheetRef>(null);

  const scrollToIndexOrOffset = ({ index, offset }) => {
    if (index) listRef.current?.scrollToIndex({ index, animated: true });
    else if (offset)
      listRef.current?.scrollToOffset({ offset, animated: true });
  };

  const selfUserId = selfData?.userId ?? -1;
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';

  const [optionsVisible, setOptionsVisible] = useState(true);

  useEffect(() => {
    const listener = Keyboard.addListener('keyboardWillShow', () => {
      setOptionsVisible(false);
    });
    const hideKeyboardListener = Keyboard.addListener(
      'keyboardWillHide',
      () => {
        setOptionsVisible(true);
      }
    );
    return () => {
      listener.remove();
      hideKeyboardListener.remove();
    };
  }, []);
  const clearChat = () => {};

  const onPressSubmitFeedback = () => {};

  const onPressChangePersona = () => {
    personaSelectionSheetRef.current?.present();
  };

  const onPressMenu = () => {
    bottomModalRef.current?.present();
  };

  return (
    <ScreenFrame>
      {/* <FastImage
        resizeMode="contain"
        source={require('@images/ai-bot-screen/ai-chat-bg.webp')}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        }}
      /> */}
      <View
        style={{
          flex: 1,
        }}
      >
        {/* <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            paddingHorizontal: 20,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.red,
          }}
        >
          <PromptSuggestionBox />
        </View> */}

        <KeyboardAdjustableFrame style={styles.keyboardFrame}>
          <MessageList
            ref={listRef}
            avatarUrl={otherUserData?.profilePicUrl ?? ''}
            chatRoomId={chatRoomId}
            lastMessage={data?.lastMessageDetails}
            lastReadTime={otherUserData?.lastReadTime ?? 0}
            otherUserName={otherUserData?.firstName ?? ''}
            scrollToIndexOrOffset={scrollToIndexOrOffset}
            selfId={selfUserId}
          />
          <Show when={optionsVisible}>
            <View
              style={{
                left: 20,
                width: 20,
              }}
            >
              <Bubble isSentBySelf={false} type="text">
                <LottieView
                  autoPlay
                  resizeMode="cover"
                  source={require('@lottie/ai-chat/text-generation.json')}
                  style={{
                    height: 30,
                    width: 50,
                  }}
                />
              </Bubble>
            </View>
          </Show>
          <Show when={optionsVisible}>
            <View>
              <FlatList
                horizontal
                data={['Need a pick-up line?', 'why am I still single?']}
                contentContainerStyle={{
                  paddingLeft: 16,
                }}
                renderItem={({ item }) => {
                  return (
                    <View
                      style={{
                        marginRight: 12,
                      }}
                    >
                      <Chip isSelected={false} label={item} />
                    </View>
                  );
                }}
              />
            </View>
          </Show>
          <InputBox
            isBotChatroom
            chatRoomId={chatRoomId}
            selfUserId={selfData?.userId ?? 0}
          />
        </KeyboardAdjustableFrame>
        <BottomModal ref={bottomModalRef}>
          <MoreOptionsBottomSheet
            clearChat={clearChat}
            submitFeedback={onPressSubmitFeedback}
            onPressChangePersona={onPressChangePersona}
          />
        </BottomModal>
        <BottomSheet ref={personaSelectionSheetRef}>
          <PersonaSelectionSheet />
        </BottomSheet>
      </View>
      <View
        style={{
          top: Math.max(40, top),
          left: 20,
          flexDirection: 'row',
          gap: 12,
          alignItems: 'center',
          width: '100%',
          position: 'absolute',
        }}
      >
        <TopNavIconButton
          icon={<CrossIcon color={colors.primary.yaleBlue} />}
          onPress={onPressBack}
        />
        <FastImage
          source={{ uri: avatarUrl }}
          style={{
            aspectRatio: 1 / 1,
            borderRadius: borderRadii.full,
            //flex: 1,
            height: dimensions[9],
            width: 36,
          }}
        />
        <OutlinedText>{name}</OutlinedText>
        <View
          style={{
            transform: [{ rotate: '90deg' }],
          }}
        >
          <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
        </View>
        <Pressable
          style={{
            transform: [{ rotate: '90deg' }],
            position: 'absolute',
            right: 32,
          }}
          onPress={onPressMenu}
        >
          <MenuHorizontalIcon
            color={colors.primary.yaleBlue}
            size={dimensions[5]}
          />
        </Pressable>
      </View>
    </ScreenFrame>
  );
};

export default AIChatScreen;
