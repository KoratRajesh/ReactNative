import {
  AIBotV2Message,
  AIBotV2MessageRaw,
  Persona,
} from '@api/v1/ai-bot/types';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  ChatIcon,
  CrossIcon,
  InfoIcon,
  LoadingModal,
  PrimaryButton,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  LeftAngleTriangle2,
  RightAngleTriangle,
} from '@components/shapes/Triangle/Triangle';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions, textVariants } from '@foundation';
import {
  useAIBotV2Personas,
  useAIBotV2SendMutations,
  useAIBotV2SuggestionsQuery,
  useCreateaiBotV2ChatroomMutation,
  usePaginatedAIBotQuery,
  useUserDetailsQuery,
} from '@hooks';
import firestore from '@react-native-firebase/firestore';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Crypto from 'expo-crypto';
import AnimatedLottieView from 'lottie-react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  GestureResponderEvent,
  Image,
  ImageBackground,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { ChatGestureDetector } from '../../../ChatMessages/components';
import { AI_THINKING_LOTTIE } from '../../../ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import { PIAccuracyFeedbackSheet } from '../../../MemePersonalityInsights/components';
import { FeedbackBottomSheet } from './components';
import { CALL_ENDED_FEEDBACK_TOAST_EVENT } from './constants';
import { AIBotV2StackParamList } from './types';
import { categorizeTimeDifference } from './utils';
const WINDOW_WIDTH = Dimensions.get('window').width;
const WINDOW_HEIGHT = Dimensions.get('window').height;
const ChatScreen = () => {
  const { data: suggestions } = useAIBotV2SuggestionsQuery({});
  const { data: userData } = useUserDetailsQuery({});
  const selfId = userData?.userId;
  const { data: personaScreenData = [] } = useAIBotV2Personas({});
  const [parentMessage, setParentMessage] = useState<AIBotV2Message | null>(
    null
  );
  const [lastMessageDetails, setLastMessageDetails] =
    useState<AIBotV2Message | null>(null);
  const { mutate: createAIBotV2ChatroomMutation, data: chatroomId } =
    useCreateaiBotV2ChatroomMutation({});
  const feedbackBottomSheetRef = useRef<BottomSheetRef>(null);
  const route = useRoute<RouteProp<AIBotV2StackParamList, 'ChatScreen'>>();
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const { selectedAgentIndex } = route.params;
  const userName = userData?.firstName ?? '';
  const { top } = useSafeAreaInsets();
  const selectedAgent = personaScreenData?.[selectedAgentIndex];
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const suggestionList =
    useMemo(() => {
      if (!selectedAgent) return [];
      const currentPersonaId = selectedAgent.personaId;
      return (
        suggestions?.['persona_id_' + currentPersonaId] ||
        suggestions?.[currentPersonaId] ||
        []
      );
    }, [selectedAgent, suggestions]) ?? [];
  useEffect(() => {
    if (chatroomId) {
      const unsubscribe = firestore()
        .collection('ai-companion_chatrooms')
        .doc(chatroomId)
        .onSnapshot((snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            if (data) {
              setLastMessageDetails(data.last_message_details);
            }
          }
        });

      return () => unsubscribe();
    }
  }, [chatroomId]);
  useEffect(() => {
    if (selectedAgent?.personaId) {
      createAIBotV2ChatroomMutation({ persona_id: selectedAgent?.personaId });
    }
  }, [createAIBotV2ChatroomMutation, selectedAgent.personaId]);

  const {
    data: messagesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = usePaginatedAIBotQuery({ chatroomId });

  const messageData = useMemo(() => {
    if (!messagesData?.pages) return [];
    return messagesData.pages.flat();
  }, [messagesData]);
  useEffect(() => {
    const listener = EventRegister.on(CALL_ENDED_FEEDBACK_TOAST_EVENT, () => {
      Toast.show({
        type: 'feedbackToast',
        text1: 'Voice chat ended',
        text2: 'How was the experience?',
        props: {
          onDislikePress: () => {
            feedbackBottomSheetRef.current?.present();
            Toast.hide();
          },
          onLikePress: () => {
            Toast.hide();
          },
        },
      });
    });
    return () => {
      if (typeof listener === 'string') {
        EventRegister.rm(listener);
      }
    };
  }, []);

  const handleSubmitFeedback = useCallback((feedbacks: string[]) => {
    if (feedbacks.length === 1 && feedbacks[0] === 'Other') {
      setTimeout(() => {
        piAccuracyFeedbackSheetRef.current?.present();
      }, 1000);
    } else {
      Toast.show({
        type: 'successToast',
        text1: `Feedback submitted!`,
        text2: 'Thanks for helping us improve',
      });
      //todo amir send feeedback to mix pannel
    }
    feedbackBottomSheetRef.current?.dismiss();
  }, []);
  const submitCustomFeedback = useCallback((feedback: string) => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted!`,
      text2: 'Thanks for helping us improve',
    });
    console.log('feedbck', feedback);
    //todo amir send feedback to mix pannel
  }, []);
  const onSwipe = useCallback((message: AIBotV2Message) => {
    setParentMessage(message);
  }, []);
  const handleLongPress = useCallback(
    (
      message: AIBotV2Message,
      isBotMessage: boolean,
      event: GestureResponderEvent,
      layout: {
        width: number;
        height: number;
        pageX: number;
        pageY: number;
      }
    ) => {
      navigation.navigate('SelectedMessage', {
        message: message,
        coordinates: { pageX: layout.pageX, pageY: layout.pageY },
        isSentBySelf: !isBotMessage,
        height: layout.height,
        width: layout.width,
        reply: onSwipe,
        chatroomId: chatroomId,
      });
    },
    [chatroomId, navigation, onSwipe]
  );
  const renderItem = useCallback(
    ({ item, index }: { item: AIBotV2Message; index: number }) => {
      const isBotMessage = !item.sender;
      const onLongPress = (
        event: GestureResponderEvent,
        layout: {
          width: number;
          height: number;
          pageX: number;
          pageY: number;
        }
      ) => {
        handleLongPress(item, isBotMessage, event, layout);
      };
      const isLastMessage = index === 0;
      let messageComponent = (
        <RenderBotMessage
          message={item}
          onLongPress={onLongPress}
          onSwipe={onSwipe}
        />
      );
      if (!isBotMessage) {
        messageComponent = (
          <View style={{ flexDirection: 'row-reverse' }}>
            <RenderUserMessage
              message={item}
              onLongPress={onLongPress}
              onSwipe={onSwipe}
            />
          </View>
        );
      }
      if (isLastMessage) {
        messageComponent = <AnimatedView>{messageComponent}</AnimatedView>;
      }
      return messageComponent;
    },
    [handleLongPress, onSwipe]
  );

  const ListHeaderComponent = useCallback(
    () => (
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: dimensions[4],
          margin: dimensions[4],
        }}
      >
        <FastImage
          source={{ uri: selectedAgent?.personaImage }}
          style={{
            width: dimensions[20],
            height: dimensions[20],
            borderRadius: borderRadii.full,
          }}
        />
        <View style={{ marginTop: dimensions[4] }}>
          <StyledText
            style={{ color: colors.primary.yaleBlue, textAlign: 'center' }}
            variant="h2"
          >
            Hi, {userName}
          </StyledText>
          <StyledText style={{ textAlign: 'center' }} variant="b2">
            {selectedAgent?.personalityDetails?.introduction}
          </StyledText>
        </View>
        <View
          style={{
            paddingHorizontal: dimensions[4],
            paddingVertical: dimensions[1],
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.background.white,
            marginTop: dimensions[3],
            borderRadius: borderRadii.sm,
          }}
        >
          <InfoIcon color={colors.typography.onyx} size={dimensions[3]} />
          <StyledText
            variant="c1-m"
            style={{
              marginLeft: dimensions[2],
              color: colors.typography.onyx,
            }}
          >
            This AI can make mistakes
          </StyledText>
        </View>
      </View>
    ),
    [selectedAgent, userName]
  );

  const keyExtractor = useCallback(
    (item: AIBotV2Message) => item.messageId,
    []
  );

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
  const removeParentMessage = useCallback(() => {
    setParentMessage(null);
  }, []);
  if (isLoading) {
    return <LoadingModal />;
  }
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: top,
          backgroundColor: colors.background.arcticBlue,
          padding: dimensions[4],
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
          hitSlop={{
            top: dimensions[2],
            bottom: dimensions[2],
            left: dimensions[2],
            right: dimensions[2],
          }}
          onPress={() => navigation.goBack()}
        />
        <FastImage
          source={{ uri: selectedAgent?.personaImage }}
          style={{
            width: dimensions[11],
            height: dimensions[11],
            borderRadius: borderRadii.full,
            marginHorizontal: dimensions[4],
          }}
        />
        <View style={{ flex: 1 }}>
          <StyledText variant="h3">{selectedAgent?.personaName}</StyledText>
          <StyledText numberOfLines={1} variant="c1-m">
            {selectedAgent?.personalityDetails?.personaType}
            {!!selectedAgent?.personalityDetails?.topics && (
              <StyledText numberOfLines={1} variant="c1-mi">
                {' ('}
                {selectedAgent?.personalityDetails?.topics}
                {')'}
              </StyledText>
            )}
          </StyledText>
        </View>
      </View>
      <ImageBackground
        source={require('@images/ai-bot-screen/ai-bot-chatroom-bg.webp')}
        style={{ width: WINDOW_WIDTH, flex: 1 }}
      >
        {!!isFetchingNextPage && (
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ActivityIndicator color={colors.primary.yaleBlue} size="small" />
          </View>
        )}
        <FlatList<AIBotV2Message>
          inverted
          removeClippedSubviews
          ListFooterComponent={ListHeaderComponent}
          data={messageData}
          initialNumToRender={20}
          keyExtractor={keyExtractor}
          maxToRenderPerBatch={20}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          updateCellsBatchingPeriod={50}
          windowSize={10}
          ListHeaderComponent={
            <Show
              when={
                !!lastMessageDetails && lastMessageDetails?.sender == selfId
              }
            >
              <LottieAnimatedView />
            </Show>
          }
          contentContainerStyle={
            messageData.length === 0
              ? {
                  flex: 1,
                  justifyContent: 'center',
                  paddingTop: WINDOW_HEIGHT / 8,
                }
              : {
                  paddingTop: dimensions[35],
                }
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
        />
        <FooterComponent
          chatroomId={chatroomId ?? ''}
          parentMessage={parentMessage}
          removeParentMessage={removeParentMessage}
          selectedAgent={selectedAgent}
          suggestionList={suggestionList}
          isCallingEnabled={
            selectedAgent?.voiceAgentDetails?.voiceEnabled ?? false
          }
        />
      </ImageBackground>
      <BottomSheet ref={feedbackBottomSheetRef}>
        <FeedbackBottomSheet onSubmitFeedback={handleSubmitFeedback} />
      </BottomSheet>
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          baseButtonLabel="Send feedback"
          isLoading={false}
          placeholder="Help us improve"
          showSubtitle={false}
          title="Share your feedback"
          titleVariant={'h4'}
          onSubmit={submitCustomFeedback}
        />
      </BottomSheet>
    </View>
  );
};

export default ChatScreen;
const inputTextVariant = textVariants['b1-m'];
const MAX_LINES = 5;
const FooterComponent = React.memo(
  ({
    suggestionList,
    isCallingEnabled,
    chatroomId,
    selectedAgent,
    parentMessage,
    removeParentMessage,
  }: {
    suggestionList: string[];
    isCallingEnabled: boolean;
    chatroomId: string;
    selectedAgent: Persona;
    parentMessage: AIBotV2Message | null;
    removeParentMessage: () => void;
  }) => {
    const { mutate: sendMessageMutation } = useAIBotV2SendMutations({});
    const { data: userData } = useUserDetailsQuery({});
    const userId = userData?.userId;
    const { bottom } = useSafeAreaInsets();
    const [startChatting, setStartChatting] = useState<boolean>(false);
    const conversationIdRef = useRef<string>('');
    const [chatMessage, setChatMessage] = useState<string>('');
    const [shouldShowCallButton, setShouldShowCallButton] =
      useState<boolean>(true);
    const textInputRef = useRef<TextInput>(null);
    const keyboardHeight = useRef(new Animated.Value(0)).current;

    const buttonViewOpacity = useRef(new Animated.Value(1)).current;

    const sendButtonOpacity = useRef(new Animated.Value(0)).current;
    const sendButtonScale = useRef(new Animated.Value(0.5)).current;

    const callButtonOpacity = useRef(new Animated.Value(1)).current;
    const callButtonScale = useRef(new Animated.Value(1)).current;
    useEffect(() => {
      if (chatroomId) {
        const unsubscribe = firestore()
          .collection('ai-companion_chatrooms')
          .doc(chatroomId)
          .onSnapshot((snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.data();
              if (data) {
                conversationIdRef.current = data.current_conversation_id;
              }
            }
          });

        return () => unsubscribe();
      }
    }, [chatroomId]);
    useEffect(() => {
      const listner = EventRegister.addEventListener(
        'COPY_MESSAGE',
        (message: AIBotV2Message) => {
          setStartChatting(true);
          setChatMessage(message.content.text ?? '');
          setTimeout(() => {
            textInputRef.current?.focus();
          }, 500);
        }
      );
      return () => {
        EventRegister.removeEventListener(listner as string);
      };
    }, []);
    useEffect(() => {
      const showEvent =
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvent =
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

      const keyboardWillShowListener = Keyboard.addListener(
        showEvent,
        (event) => {
          const height =
            Platform.OS == 'android' ? 40 : event.endCoordinates.height;
          Animated.timing(keyboardHeight, {
            duration: event.duration || 250,
            toValue: height,
            useNativeDriver: true,
          }).start();
        }
      );

      const keyboardWillHideListener = Keyboard.addListener(
        hideEvent,
        (event) => {
          Animated.timing(keyboardHeight, {
            duration: event.duration || 250,
            toValue: 0,
            useNativeDriver: true,
          }).start(() => {
            if (chatMessage.trim().length == 0) {
              // setStartChatting(false);
            }
          });
        }
      );

      return () => {
        keyboardWillShowListener.remove();
        keyboardWillHideListener.remove();
      };
    }, [chatMessage, keyboardHeight]);
    useEffect(() => {
      if (startChatting) {
        Animated.timing(buttonViewOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      } else {
        setTimeout(() => {
          Animated.timing(buttonViewOpacity, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }).start();
        }, 100);
      }
    }, [startChatting, buttonViewOpacity]);

    useEffect(() => {
      if (chatMessage.length > 0) {
        Animated.parallel([
          Animated.spring(sendButtonScale, {
            toValue: 1,
            tension: 100,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.timing(sendButtonOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();

        Animated.parallel([
          Animated.timing(callButtonScale, {
            toValue: 0.5,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(callButtonOpacity, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start(({ finished }) => {
          if (finished) {
            setShouldShowCallButton(false);
          }
        });
      } else {
        setShouldShowCallButton(true);

        Animated.parallel([
          Animated.timing(sendButtonScale, {
            toValue: 0.5,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(sendButtonOpacity, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();

        Animated.parallel([
          Animated.spring(callButtonScale, {
            toValue: 1,
            tension: 100,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.timing(callButtonOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, [
      chatMessage,
      sendButtonScale,
      sendButtonOpacity,
      callButtonScale,
      callButtonOpacity,
    ]);

    const handleChangeChatMessage = useCallback((text: string) => {
      text = text.trim?.() ?? '';
      setChatMessage(text);
    }, []);
    const handleCalling = useCallback(() => {}, []);
    const handleStartChatting = useCallback(() => {
      setStartChatting(true);
      setTimeout(() => {
        textInputRef.current?.focus();
      }, 500);
    }, []);
    const blurHandler = useCallback(() => {}, []);
    const getMessagePayload = useCallback(
      (text: string) => {
        text = text.trim?.() ?? '';
        if (!text || !chatroomId) {
          return null;
        }
        const messagePayload: AIBotV2MessageRaw = {
          chatroom_id: chatroomId,
          content: {
            text: text,
          },
          content_type: 'text',
          message_id: Crypto.randomUUID(),
          meta: {
            reply: {
              parent_message_id: parentMessage?.messageId ?? '',
              original_message: parentMessage,
            },
          },
          meta_type: parentMessage?.messageId ? 'reply' : 'text',
          type: parentMessage?.messageId ? 'reply' : 'text',
          conversation_id: conversationIdRef.current,
          persona_type: selectedAgent?.personalityDetails?.personaType,
          created_at: Date.now(),
          updated_at: Date.now(),
          persona_id: selectedAgent?.personaId,
          sender: userId ?? 0,
        };
        return messagePayload;
      },
      [
        chatroomId,
        parentMessage,
        selectedAgent?.personaId,
        selectedAgent?.personalityDetails?.personaType,
        userId,
      ]
    );
    const sendTextMessage = useCallback(() => {
      const messagePayload = getMessagePayload(chatMessage);
      if (messagePayload) {
        sendMessageMutation({ message: messagePayload });
        setChatMessage('');
        setTimeout(() => {
          textInputRef.current?.clear();
        }, 500);
        removeParentMessage();
      }
    }, [
      chatMessage,
      getMessagePayload,
      removeParentMessage,
      sendMessageMutation,
    ]);
    useEffect(() => {
      if (parentMessage?.content?.text) {
        setStartChatting(true);
      }
    }, [parentMessage?.content?.text, setStartChatting]);
    return (
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.background.white,
          paddingTop: dimensions[2],
          paddingBottom:
            bottom + (Platform.OS === 'android' ? dimensions[2] : 0),
          transform: [
            {
              translateY: keyboardHeight.interpolate({
                inputRange: [0, 1000],
                outputRange: [0, -1000],
                extrapolate: 'clamp',
              }),
            },
          ],
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: dimensions[2],
            paddingHorizontal: dimensions[4],
          }}
        >
          {suggestionList.map((suggestion, index) => {
            return (
              <TouchableOpacity
                key={index.toString() + suggestion}
                style={{
                  paddingHorizontal: dimensions[2.5],
                  paddingVertical: dimensions[1.5],
                  borderWidth: 1,
                  borderColor: colors.divider.dividerWhiteDiv,
                  borderRadius: borderRadii.md,
                }}
                onPress={() => {
                  setStartChatting(true);
                  setTimeout(() => {
                    textInputRef.current?.setNativeProps({
                      text: suggestion.trim() ?? '',
                    });
                    textInputRef.current?.focus();
                  }, 500);
                }}
              >
                <StyledText
                  style={{ color: colors.typography.onyx }}
                  variant="c1-m"
                >
                  {suggestion}
                </StyledText>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={{
              paddingHorizontal: dimensions[2.5],
              paddingVertical: dimensions[1.5],
              borderWidth: 1,
              borderColor: colors.divider.dividerWhiteDiv,
              borderRadius: borderRadii.md,
              backgroundColor: colors.primary.yaleBlue,
            }}
            onPress={handleStartChatting}
          >
            <StyledText style={{ color: colors.common.white }} variant="c1-m">
              Use your brain! 🤌🏻
            </StyledText>
          </TouchableOpacity>
        </ScrollView>
        {!startChatting ? (
          <Animated.View
            style={{
              width: '100%',
              paddingTop: dimensions[4],
              paddingHorizontal: dimensions[3],
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: buttonViewOpacity,
            }}
          >
            <PrimaryButton
              borderWidth={1.2}
              icon={<ChatIcon />}
              label={'Ask anything'}
              size={'lgStreach'}
              textColor={colors.typography.tDisabled}
              variant={'white'}
              wrapperStyle={{ borderColor: colors.primary.yaleBlue }}
              onPress={handleStartChatting}
            />
            {!!isCallingEnabled && (
              <>
                <View style={{ width: dimensions[2] }} />
                <PrimaryButton
                  borderWidth={0}
                  label={'Call'}
                  size={'lgStreach'}
                  variant={'aquaGreen'}
                  icon={
                    <Image
                      source={require('@images/invite-crush/call.webp')}
                      style={{
                        width: dimensions[4],
                        height: dimensions[4],
                        tintColor: colors.common.white,
                      }}
                    />
                  }
                  onPress={handleCalling}
                />
              </>
            )}
          </Animated.View>
        ) : (
          <Animated.View
            style={{
              width: '100%',
              paddingTop: dimensions[3],
              paddingHorizontal: dimensions[3],
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{
                  borderWidth: 1,
                  borderRadius: borderRadii.md,
                  borderColor: colors.primary.yaleBlue,
                  flex: 1,
                  paddingHorizontal: dimensions[4],
                  paddingTop: parentMessage ? dimensions[2] : dimensions[2.5],
                  paddingBottom: dimensions[2.5],
                }}
              >
                <Show when={!!parentMessage}>
                  <View
                    style={{
                      alignItems: 'center',
                      backgroundColor: colors.monoVariants.chillGrey_1,
                      borderRadius: borderRadii.sm,
                      flexDirection: 'row',
                      gap: dimensions[2],
                      padding: dimensions[2],
                      marginBottom: dimensions[2],
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        gap: dimensions[1],
                        justifyContent: 'center',
                      }}
                    >
                      <StyledText
                        style={{ color: colors.typography.tDisabled }}
                        variant="b2-m"
                      >
                        {parentMessage?.sender ? 'You' : 'AI'}
                      </StyledText>
                      <StyledText
                        numberOfLines={2}
                        style={{ color: colors.typography.vampireBlack }}
                        variant="b2-m"
                      >
                        {parentMessage?.content?.text || ''}
                      </StyledText>
                    </View>
                    <Pressable hitSlop={16} onPress={removeParentMessage}>
                      <CrossIcon
                        color={colors.primary.yaleBlue}
                        size={dimensions[4]}
                      />
                    </Pressable>
                  </View>
                </Show>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <TextInput
                    ref={textInputRef}
                    multiline
                    allowFontScaling={false}
                    placeholder="Ask anything..."
                    placeholderTextColor={colors.typography.tDisabled}
                    value={chatMessage}
                    style={{
                      flex: 1,
                      fontFamily: 'GT-Maru-Medium',
                      fontSize: 14,
                      lineHeight: 16,
                      maxHeight:
                        MAX_LINES * inputTextVariant.lineHeight +
                        (inputTextVariant.lineHeight -
                          inputTextVariant.fontSize),
                      paddingBottom: 0,
                      paddingTop: 0,
                    }}
                    onChangeText={handleChangeChatMessage}
                    onEndEditing={blurHandler}
                  />
                  <Animated.View
                    pointerEvents={chatMessage.length > 0 ? 'auto' : 'none'}
                    style={{
                      marginLeft: dimensions[2],
                      opacity: sendButtonOpacity,
                      transform: [{ scale: sendButtonScale }],
                    }}
                  >
                    <Pressable
                      hitSlop={dimensions[2]}
                      style={{ alignSelf: 'center' }}
                      onPress={sendTextMessage}
                    >
                      <FastImage
                        source={require('@images/chat-screen/sendbutton.webp')}
                        style={{
                          width: dimensions[4],
                          height: dimensions[4],
                          transform: [{ scale: 1.5 }],
                        }}
                      />
                    </Pressable>
                  </Animated.View>
                </View>
              </View>
              {shouldShowCallButton ? (
                <Animated.View
                  style={{
                    opacity: callButtonOpacity,
                    transform: [{ scale: callButtonScale }],
                  }}
                >
                  <TouchableOpacity
                    style={{
                      padding: dimensions[3],
                      borderRadius: borderRadii.full,
                      backgroundColor: colors.semantics.aquaGreen,
                      marginLeft: dimensions[2],
                    }}
                    onPress={handleCalling}
                  >
                    <Image
                      source={require('@images/invite-crush/call.webp')}
                      style={{
                        width: dimensions[4],
                        height: dimensions[4],
                        tintColor: colors.common.white,
                      }}
                    />
                  </TouchableOpacity>
                </Animated.View>
              ) : null}
            </View>
          </Animated.View>
        )}
      </Animated.View>
    );
  }
);
const RenderBotMessage = React.memo(
  ({
    message,
    onLongPress,
    onSwipe,
  }: {
    message: AIBotV2Message;
    onSwipe: (message: AIBotV2Message) => void;
    onLongPress: (
      event: GestureResponderEvent,
      layout: { width: number; height: number; pageX: number; pageY: number }
    ) => void;
  }) => {
    const viewRef = React.useRef<View>(null);

    const handleLongPress = (event: GestureResponderEvent) => {
      viewRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        onLongPress(event, { width, height, pageX, pageY });
      });
    };

    return (
      <ChatGestureDetector
        isAIBotChatroom={false}
        onLongPress={(e) => {
          handleLongPress(e as unknown as GestureResponderEvent);
        }}
        onSwipe={() => {
          onSwipe?.(message);
        }}
      >
        <View style={{ flexDirection: 'row', marginLeft: dimensions[2] }}>
          <View
            style={{
              left: 2.2,
              position: 'absolute',
              top: 11.8 / 2,
              zIndex: 1,
            }}
          >
            <LeftAngleTriangle2 size={dimensions[3.5]} />
          </View>
          <Pressable
            ref={viewRef}
            style={{
              alignSelf: 'flex-start',
              borderColor: colors.background.greyish,
              borderRadius: borderRadii.md,
              borderTopLeftRadius: 0,
              borderWidth: 1,
              margin: dimensions[3],
              marginVertical: dimensions[1.5],
              maxWidth: WINDOW_WIDTH * 0.8,
              padding: dimensions[3],
              backgroundColor: colors.background.greyish,
            }}
            onLongPress={handleLongPress}
          >
            <StyledText variant="b2-m">
              {' '}
              {message.content?.text || ''}
            </StyledText>
            <View style={{ width: '100%' }}>
              <StyledText
                variant="c1-m"
                style={{
                  color: colors.typography.greyText,
                  textAlign: 'right',
                  marginTop: dimensions[1],
                }}
              >
                {categorizeTimeDifference(message.createdAt)}
              </StyledText>
            </View>
          </Pressable>
        </View>
      </ChatGestureDetector>
    );
  }
);

export const RenderUserMessage = React.memo(
  ({
    message,
    onLongPress,
    onSwipe,
  }: {
    message: AIBotV2Message;
    onSwipe: (message: AIBotV2Message) => void;
    onLongPress: (
      event: GestureResponderEvent,
      layout: { width: number; height: number; pageX: number; pageY: number }
    ) => void;
  }) => {
    const viewRef = React.useRef<View>(null);

    const handleLongPress = (event: GestureResponderEvent) => {
      viewRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        onLongPress(event, { width, height, pageX, pageY });
      });
    };

    return (
      <ChatGestureDetector
        isAIBotChatroom={false}
        onLongPress={(e) => {
          handleLongPress(e as unknown as GestureResponderEvent);
        }}
        onSwipe={() => {
          onSwipe?.(message);
        }}
      >
        <View style={{ flexDirection: 'row', marginRight: dimensions[2] }}>
          <View
            style={{
              position: 'absolute',
              right: 2,
              top: 11.8 / 2,
              zIndex: 1,
            }}
          >
            <RightAngleTriangle
              color={colors.background.white}
              size={dimensions[3]}
            />
          </View>
          <Pressable
            ref={viewRef}
            style={{
              alignSelf: 'flex-start',
              borderColor: colors.background.greyish,
              borderRadius: borderRadii.md,
              borderTopRightRadius: 0,
              borderWidth: 1,
              margin: dimensions[3],
              marginVertical: dimensions[1.5],
              maxWidth: WINDOW_WIDTH * 0.8,
              padding: dimensions[3],
              backgroundColor: colors.background.white,
            }}
            onLongPress={handleLongPress}
          >
            {message.type === 'reply' && (
              <View
                style={{
                  backgroundColor: colors.monoVariants.chillGrey_1,
                  paddingHorizontal: dimensions[4],
                  paddingVertical: dimensions[2],
                  borderRadius: borderRadii.md,
                  marginBottom: dimensions[4],
                }}
              >
                <StyledText
                  numberOfLines={2}
                  style={{ color: colors.typography.onyx }}
                >
                  {message.meta?.reply?.originalMessage?.content?.text}
                </StyledText>
              </View>
            )}
            <StyledText variant="b2-m">
              {' '}
              {message.content?.text || ''}
            </StyledText>
            <View style={{ width: '100%' }}>
              <StyledText
                variant="c1-m"
                style={{
                  color: colors.typography.greyText,
                  textAlign: 'right',
                  marginTop: dimensions[1],
                }}
              >
                {categorizeTimeDifference(message.createdAt)}
              </StyledText>
            </View>
          </Pressable>
        </View>
      </ChatGestureDetector>
    );
  }
);
const AnimatedView = React.memo(
  ({ children }: { children: React.ReactNode }) => {
    const translateY = useRef(new Animated.Value(80)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, [translateY, opacity]);

    return (
      <Animated.View
        style={{
          transform: [{ translateY: translateY }],
          opacity: opacity,
        }}
      >
        {children}
      </Animated.View>
    );
  }
);

const LottieAnimatedView = React.memo(() => {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, 300);
  }, [opacity]);
  return (
    <Animated.View style={{ opacity: opacity }}>
      <AnimatedLottieView
        autoPlay
        renderMode="HARDWARE"
        resizeMode="cover"
        source={{ uri: AI_THINKING_LOTTIE }}
        style={{
          height: 68 * 1.02,
          width: 176 * 1.02,
          marginBottom: dimensions[3],
        }}
      />
    </Animated.View>
  );
});
