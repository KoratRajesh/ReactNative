import * as Crypto from 'expo-crypto';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  FlatList,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import {
  ArrowIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  LoadingModal,
  MenuHorizontalIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  TopNavIconButton,
} from '@components';
import {
  MessageList,
  MoreOptionsBottomSheet,
  PersonaSelectionSheet,
  PromptSuggestionBox,
  QuickQuestionList,
} from './components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useAIBotFeatureQuery, useAIChatRoomDetailsQuery } from '@hooks';
import { useEffect, useRef, useState } from 'react';

import { Alert } from 'react-native';
import { ChatRoomUser } from '@types';
import FastImage from 'react-native-fast-image';
import { InputBox } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import { Props } from './types';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useBothUserDetails } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AIChatScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const onPressBack = () => {
    navigation.goBack();
  };

  const [chatRoomId, setChatRoomId] = useState(route.params.chatroomId);

  const { data } = useAIChatRoomDetailsQuery({ roomId: chatRoomId });

  const { data: aiBotData } = useAIBotFeatureQuery({});

  const listRef = useRef<FlatList>(null);

  const [currentPersona, setCurrentPersona] = useState(data?.botType);

  useEffect(() => {
    setCurrentPersona(data?.botType);
    setSuggestionVisible(data && !data?.lastMessageDetails);
  }, [data?.botType, data?.lastMessageDetails, data]);

  const { selfData, userList } = useBothUserDetails(chatRoomId);
  const [suggestionVisible, setSuggestionVisible] = useState(
    !data?.lastMessageDetails
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [fadeAnim, setFadeAnim] = useState(new Animated.Value(0)); // Initial value for opacity: 0
  const [showLoading, setShowLoading] = useState(false);
  // useEffect(() => {

  // }, [data?.lastMessageDetails, fadeAnim]);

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
  useEffect(() => {
    if (Platform.OS === 'android') {
      const listener = Keyboard.addListener('keyboardDidShow', () => {
        setOptionsVisible(false);
      });
      const hideKeyboardListener = Keyboard.addListener(
        'keyboardDidHide',
        () => {
          setOptionsVisible(true);
        }
      );
      return () => {
        listener.remove();
        hideKeyboardListener.remove();
      };
    }
  }, []);
  const clearChat = async () => {
    AnalyticsManager.logEvent({
      eventName: 'More Options : Clear Chat',
      eventType: EventEnum.AIChatScreen,
      properties: {
        chatroom_id: chatRoomId,
        type_of_chat: data?.botType,
      },
    });
    bottomModalRef.current?.dismiss();
    Alert.alert(
      'Are you sure you want to clear the chat?',
      'This will delete all messages',
      [
        {
          onPress: () => {},
          style: 'cancel',
          text: 'Cancel',
        },
        {
          onPress: async () => {
            Keyboard.dismiss();
            setShowLoading(true);
            await firestore()
              .collection('ai-chatrooms')
              .doc(chatRoomId)
              .update({
                current_conversation_id: Crypto.randomUUID(),
                last_message_details: null,
              });
            setShowLoading(false);
          },
          style: 'cancel',
          text: 'Confirm',
        },
      ]
    );
  };

  // const onPressSubmitFeedback = () => {};

  const onPressChangePersona = (type: 'top bar' | 'menu') => {
    if (data?.botType === 'cupid') return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIChatScreen,
      eventName: 'Change Persona',
      properties: {
        chatroom_id: chatRoomId,
        type_of_chat: data?.botType,
        flow: type,
      },
    });
    Keyboard.dismiss();
    bottomModalRef.current?.dismiss();
    personaSelectionSheetRef.current?.present();
  };

  const onSendMessage = () => {
    setSuggestionVisible(false);
    console.log(data?.lastMessageDetails);
    if (!data?.lastMessageDetails && data?.botType != 'cupid') {
      console.log('playing animation');
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }).start();
        }, 3000);
      });
    }
  };

  const onChangePersona = (persona: string) => {
    const newChatroomId =
      aiBotData?.chatroomDetails.chatroomMeta[persona].chatroomId;
    setChatRoomId(newChatroomId);
    setCurrentPersona(persona);
    personaSelectionSheetRef.current?.dismiss();
  };
  console.log(currentPersona, 'persona');
  const onPressMenu = () => {
    bottomModalRef.current?.present();
  };

  return (
    <ScreenFrame shouldCloseKeyboard={false}>
      <FastImage
        resizeMode="cover"
        source={require('@images/ai-bot-screen/ai-chat-bg.webp')}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        }}
      />

      <View
        style={{
          flex: 1,
          bottom: 20,
        }}
      >
        <KeyboardAdjustableFrame style={styles.keyboardFrame}>
          <Show when={!!data}>
            <MessageList
              ref={listRef}
              avatarUrl={otherUserData?.profilePicUrl ?? ''}
              botType={data?.botType ?? ''}
              chatRoomId={chatRoomId}
              conversationId={data?.currentConversationId ?? ''}
              lastMessage={data?.lastMessageDetails}
              lastReadTime={otherUserData?.lastReadTime ?? 0}
              otherUserName={otherUserData?.firstName ?? ''}
              scrollToIndexOrOffset={scrollToIndexOrOffset}
              selfId={selfUserId}
            />
          </Show>
          <Show
            when={
              !!data?.lastMessageDetails &&
              data?.lastMessageDetails?.senderId != 0
            }
          >
            <LottieView
              autoPlay
              resizeMode="contain"
              source={require('@lottie/ai-chat/ai-typing.json')}
              style={{
                height: 32,
                width: 160,
                alignSelf: 'center',
              }}
            />
          </Show>
          <Show when={suggestionVisible}>
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                paddingHorizontal: 20,
                bottom: 0,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <PromptSuggestionBox
                chatroomId={chatRoomId}
                conversationId={data?.currentConversationId}
                image={otherUserData?.profilePicUrl}
                selfUserId={selfUserId}
                type={data?.botType}
                onSendQuestion={() => {
                  setSuggestionVisible(false);
                  onSendMessage();
                }}
              />
            </View>
          </Show>
          <Show when={optionsVisible ? !!data?.lastMessageDetails : false}>
            <QuickQuestionList
              botType={data?.botType}
              chatroomId={chatRoomId}
              conversationId={data?.currentConversationId}
              selfUserId={selfUserId}
            />
          </Show>
          <InputBox
            isBotChatroom
            botType={data?.botType ?? ''}
            chatRoomId={chatRoomId}
            conversationId={data?.currentConversationId ?? ''}
            selfUserId={selfData?.userId ?? 0}
            onSendMessage={onSendMessage}
          />
        </KeyboardAdjustableFrame>
        <BottomModal ref={bottomModalRef}>
          <MoreOptionsBottomSheet
            botType={data?.botType}
            clearChat={clearChat}
            onPressChangePersona={() => {
              onPressChangePersona('menu');
            }}
          />
        </BottomModal>
        <BottomSheet ref={personaSelectionSheetRef}>
          <PersonaSelectionSheet
            currentPersona={currentPersona}
            onChangePersona={onChangePersona}
          />
        </BottomSheet>
      </View>
      <LinearGradient
        colors={['#C1DFF2', '#D6EFE9', '#F8FFF2']}
        end={{ x: 1, y: 0.5 }}
        start={{ x: 0, y: 0.5 }}
        style={{
          top: 0,
          paddingTop: Math.max(60, top),
          paddingLeft: 20,
          paddingBottom: 16,
          flexDirection: 'row',
          gap: 12,
          alignItems: 'center',
          width: '100%',
          position: 'absolute',
          backgroundColor: colors.common.white,
        }}
      >
        <TopNavIconButton
          icon={<CrossIcon color={colors.primary.yaleBlue} />}
          onPress={onPressBack}
        />
        <Pressable
          onPress={() => {
            onPressChangePersona('top bar');
          }}
        >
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
        </Pressable>
        <Pressable
          onPress={() => {
            onPressChangePersona('top bar');
          }}
        >
          <OutlinedText>{name}</OutlinedText>
        </Pressable>
        <Show when={data?.botType != 'cupid'}>
          <Pressable
            style={{
              transform: [{ rotate: '90deg' }],
            }}
            onPress={() => {
              onPressChangePersona('top bar');
            }}
          >
            <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
          </Pressable>
        </Show>
        <View
          style={{
            flex: 1,
          }}
        />
        <Pressable
          style={{
            transform: [{ rotate: '90deg' }],
            width: dimensions[7],
            right: 16,
          }}
          onPress={onPressMenu}
        >
          <MenuHorizontalIcon
            color={colors.primary.yaleBlue}
            size={dimensions[5]}
          />
        </Pressable>
      </LinearGradient>
      <Animated.View // Special animatable View
        style={{
          position: 'absolute',
          top: 80,
          left: 40,
          opacity: fadeAnim, // Bind opacity to animated value
        }}
      >
        <FastImage
          source={require('@images/ai-bot-screen/persona-tooltip.webp')}
          style={{
            height: 45,
            width: 179,
          }}
        />
      </Animated.View>
      <Modal transparent visible={showLoading}>
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default AIChatScreen;
