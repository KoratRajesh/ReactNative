import * as Crypto from 'expo-crypto';

import {
  AIPurchaseSheet,
  InputBox,
  MessageList,
  MoreOptionsBottomSheet,
  PersonaSelectionSheet,
  PromptSuggestionBox,
  QuickQuestionList,
} from './components';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  FlatList,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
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
import { ChatRoomUser, PurchasableGroupTypes } from '@types';
import MessagePaywall, {
  MessagePaywallRef,
} from './components/MessagePaywall/MessagePaywall';
import {
  PaymentErrorModal,
  PaymentSuccessModal,
} from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useAIBotFeatureQuery,
  useAIChatRoomDetailsQuery,
  useFetchAvailableItems,
  useFetchInitData,
  useRechargeAIMessageMutation,
  useSendAIBotMessageMutation,
} from '@hooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { AiInputRef } from './components/InputBox/types';
import { Alert } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from 'react-native-fast-image';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import LottieView from 'lottie-react-native';
import { Props } from './types';
import camelize from 'camelize';
import { createAiGiftMessage } from './utils';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { useBothUserDetails } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutAnimation } from 'react-native';

const groupTypeMap = {
  TEA: 'tea',
  CANDLE: 'candle',
  CROWN: 'crown',
  NOTEBOOK: 'notebook',
  THUGLIFE_SPECS: 'thuglifeSpecs',
  TISSUE_BOX: 'tissueBox',
  CHOCOLATE: 'chocolate',
  ROSE: 'rose',
};

const itemsMap = {
  rant: ['notebook', 'tissueBox', 'candle'],
  roast: ['tea', 'crown', 'thuglifeSpecs'],
  sexualWellness: ['rose', 'chocolate', 'candle'],
};

const AIChatScreen = ({ navigation, route }: Props) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { data: aiBotStaticData } = useFetchInitData({
    select: (data) => data.aiBotData,
  });

  const { mutateAsync: rechargeAIMessageLimit } =
    useRechargeAIMessageMutation();

  const { data: availableItems } = useFetchAvailableItems({});

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  const { top } = useSafeAreaInsets();
  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.pop();
    }
  };

  const [chatRoomId, setChatRoomId] = useState(route.params.chatroomId);

  useEffect(() => {
    setChatRoomId(route.params.chatroomId);
  }, [route.params.chatroomId]);

  const { mutate: aiBotMutate } = useSendAIBotMessageMutation();

  const { data } = useAIChatRoomDetailsQuery({ roomId: chatRoomId });

  const { data: aiBotData } = useAIBotFeatureQuery({});
  const [currentPersona, setCurrentPersona] = useState(data?.botType);

  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    setCurrentPersona(data?.botType);
    setSuggestionVisible(data ? !data?.lastMessageDetails : false);
  }, [data?.botType, data?.lastMessageDetails, data]);

  const { selfData, userList } = useBothUserDetails(chatRoomId);
  const [suggestionVisible, setSuggestionVisible] = useState(
    !data?.lastMessageDetails
  );

  const fadeAnim = useRef(new Animated.Value(0));
  const [showLoading, setShowLoading] = useState(false);

  const otherChatroomUser = userList?.filter(
    (user) => user.userId !== selfData?.userId
  ) as ChatRoomUser[];
  const otherUserData =
    otherChatroomUser && otherChatroomUser.length > 0
      ? otherChatroomUser[0]
      : null;

  const bottomModalRef = useRef<BottomModalRef>(null);
  const handledAvailableItemsRef = useRef<boolean>(false);
  const personaSelectionSheetRef = useRef<BottomSheetRef>(null);
  const purchasesSheetRef = useRef<BottomSheetRef>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const scrollToIndexOrOffset = ({ index, offset }) => {
    if (index) listRef.current?.scrollToIndex({ index, animated: true });
    else if (offset)
      listRef.current?.scrollToOffset({ offset, animated: true });
  };

  const textInputRef = useRef<AiInputRef>(null);

  const selfUserId = selfData?.userId ?? -1;
  const name = otherUserData?.firstName ?? '';

  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (currentPersona && aiBotData) {
      console.log('currentPersona', currentPersona);
      console.log('aiBotData', aiBotData);
      setAvatarUrl(
        aiBotData?.chatroomDetails.chatroomMeta[camelize(currentPersona)].image
      );
    }
  }, [currentPersona, aiBotData]);

  const [optionsVisible, setOptionsVisible] = useState(true);

  useEffect(() => {
    const showKeyboard = () => setOptionsVisible(false);
    const hideKeyboard = () => setOptionsVisible(true);

    let showListener, hideListener;

    if (Platform.OS === 'ios') {
      showListener = Keyboard.addListener('keyboardWillShow', showKeyboard);
      hideListener = Keyboard.addListener('keyboardWillHide', hideKeyboard);
    } else if (Platform.OS === 'android') {
      showListener = Keyboard.addListener('keyboardDidShow', showKeyboard);
      hideListener = Keyboard.addListener('keyboardDidHide', hideKeyboard);
    }

    return () => {
      if (showListener) showListener.remove();
      if (hideListener) hideListener.remove();
    };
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

  const lastReadMutate = useCallback(async () => {
    const chatRoomQuery = firestore()
      .collection('ai-chatrooms')
      .doc(chatRoomId);
    const roomDataDoc = await chatRoomQuery.get();

    const roomData = roomDataDoc.data();
    if (!roomData) {
      throw new Error(
        'Last read time: failed to query chatroom from Firestore.'
      );
    }

    const users = roomData.users;

    const userIndex = users.findIndex(
      (user) => user.user_id === selfData?.userId
    );
    if (userIndex === -1) {
      throw new Error(
        `Failed to update last read time: user not found in chatroom. ${chatRoomId}`
      );
    }
    const user = users[userIndex];
    user.last_read_time = Date.now();

    chatRoomQuery.set({ users: users }, { merge: true });
  }, [chatRoomId, selfData?.userId]);

  useEffect(() => {
    lastReadMutate();
  }, [lastReadMutate]);

  const onPressChangePersona = useCallback(
    (type: 'top bar' | 'menu') => {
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
      handledAvailableItemsRef.current = false;
      Keyboard.dismiss();
      bottomModalRef.current?.dismiss();
      personaSelectionSheetRef.current?.present();
    },
    [chatRoomId, data?.botType]
  );

  const onSendMessage = useCallback(() => {
    setSuggestionVisible(false);
    if (!data?.lastMessageDetails && data?.botType != 'cupid') {
      Animated.timing(fadeAnim.current, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          Animated.timing(fadeAnim.current, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }).start();
        }, 3000);
      });
    }
  }, [data?.botType, data?.lastMessageDetails]);

  const onChangePersona = (persona: string) => {
    const newChatroomId =
      aiBotData?.chatroomDetails.chatroomMeta[persona].chatroomId;
    setChatRoomId(newChatroomId);
    setCurrentPersona(persona);
    personaSelectionSheetRef.current?.dismiss();
  };
  const onPressMenu = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      bottomModalRef.current?.present();
    }, 10);
  };
  const onPressGift = (flow: 'floating' | 'bottom') => {
    Keyboard.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIGiftOption,
      eventName: 'Gift option pressed',
      properties: {
        chatroom_id: chatRoomId,
        type_of_chat: data?.botType,
        flow,
      },
    });
    purchasesSheetRef.current?.present();
  };

  const onPurchaseFailure = (
    error: string,
    pending: boolean,
    errorCode: string
  ) => {
    setShowLoading(false);
    if (errorCode === 'E_USER_CANCELLED') {
      // purchasesSheetRef.current?.present();
      return;
    }
    setErrorCode(errorCode);
    setErrorMessage(error);
    setErrorModalVisivle(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIGiftOption,
      eventName: 'Payment Failure appeared',
      properties: {
        chatroom_id: chatRoomId,
        type_of_chat: data?.botType,
        errorCode,
      },
    });
  };

  const convertCamelToSnake = (str: string) => {
    return str.replace(/([a-zA-Z])(?=[A-Z])/g, '$1_').toLowerCase();
  };

  const sendGiftMessage = useCallback(
    async (groupType: PurchasableGroupTypes) => {
      if (!data?.botType) return;
      purchasesSheetRef.current?.dismiss();
      const itemUrl: string =
        aiBotStaticData?.giftUrlMap[groupTypeMap[groupType]] ?? '';
      const message = createAiGiftMessage(groupType, selfUserId, itemUrl);
      onSendMessage();
      aiBotMutate({
        chatRoomId,
        message,
        conversationId: data?.currentConversationId ?? '',
        botType: convertCamelToSnake(data?.botType ?? ''),
      });
    },
    [
      aiBotMutate,
      aiBotStaticData?.giftUrlMap,
      chatRoomId,
      data?.botType,
      data?.currentConversationId,
      onSendMessage,
      selfUserId,
    ]
  );
  useEffect(() => {
    if ((availableItems?.itemsAvailable.aiMessage ?? 0) > 0) {
      if (data?.paywallDetails?.status === 'ENABLED') {
        rechargeAIMessageLimit({
          botType: convertCamelToSnake(data?.botType ?? ''),
          chatroomId: chatRoomId,
        });
      }
    }
  }, [availableItems, chatRoomId, data, rechargeAIMessageLimit]);
  const onPurchaseSuccess = async (groupType: PurchasableGroupTypes | '') => {
    if (!groupType) return;
    setShowLoading(false);
    openSuccessModal();
    if (groupType === 'AI_MESSAGE') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentSuccessPopup,
        eventName: 'Appeared',
        properties: {
          type_of_chat: data?.botType,
          groupType,
        },
      });
      await rechargeAIMessageLimit({
        botType: convertCamelToSnake(data?.botType ?? ''),
        chatroomId: chatRoomId,
      });
    } else {
      await sendGiftMessage(groupType);
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIGiftOption,
        eventName: 'Payment Success appeared',
        properties: {
          chatroom_id: chatRoomId,
          type_of_chat: data?.botType,
          errorCode,
        },
      });
    }
  };

  const onPurchaseStart = () => {
    purchasesSheetRef.current?.dismiss();
    setShowLoading(true);
  };

  const onPressAllGifts = useCallback(() => {
    if (!data) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIGiftOption,
      eventName: 'All gift option pressed',
      properties: {
        chatroom_id: chatRoomId,
        type_of_chat: data?.botType,
      },
    });
    bottomModalRef.current?.dismiss();
    navigation.navigate('AIConsumedProducts', {
      botType: data?.botType as 'cupid' | 'roast' | 'rant' | 'sexualWellness',
    });
  }, [chatRoomId, data, navigation]);

  const manuallyFocusInput = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIChat,
      eventName: 'Use brain button',
      properties: {
        chatroom_id: chatRoomId,
        type_of_chat: data?.botType,
      },
    });
    textInputRef.current?.focus();
  }, [chatRoomId, data?.botType]);

  const checkForUnusedGifts = useCallback(async () => {
    if (!data?.botType) return;
    if (handledAvailableItemsRef.current) return;
    const items: string[] = itemsMap[data?.botType];
    if (!items) return;
    const typesToCheck = Object.values(groupTypeMap);
    const availableItemsData = availableItems?.itemsAvailable;
    if (!availableItemsData) return;
    for (const type of typesToCheck) {
      if (!items.includes(type)) continue;
      if (availableItemsData[type] > 0) {
        const key = Object.keys(groupTypeMap).find(
          (key) => groupTypeMap[key] === type
        );
        if (key) {
          await sendGiftMessage(key as PurchasableGroupTypes);
        }
      }
    }
    handledAvailableItemsRef.current = true;
  }, [availableItems?.itemsAvailable, data?.botType, sendGiftMessage]);
  const messagePaywallRef = useRef<MessagePaywallRef>(null);
  useEffect(() => {
    checkForUnusedGifts();
  }, [checkForUnusedGifts]);
  const showPaywall = useMemo(() => {
    return data?.paywallDetails
      ? data?.paywallDetails?.status === 'ENABLED'
      : false;
  }, [data?.paywallDetails]);
  useEffect(() => {
    const keyboardWillShow = (e: { endCoordinates: { height: number } }) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setKeyboardHeight(e.endCoordinates.height);
    };

    const keyboardWillHide = () => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setKeyboardHeight(0);
    };

    const showSubscription = Keyboard.addListener(
      'keyboardWillShow',
      keyboardWillShow
    );
    const hideSubscription = Keyboard.addListener(
      'keyboardWillHide',
      keyboardWillHide
    );

    if (textInputRef && textInputRef.current) {
      textInputRef.current.focus();
    }

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);
  return (
    <ScreenFrame shouldCloseKeyboard={false}>
      <FastImage
        resizeMode="cover"
        source={require('@images/common/doodle-black.webp')}
        style={[
          StyleSheet.absoluteFillObject,
          {
            opacity: 0.06,
          },
        ]}
      />
      <View style={{ flex: 1 }}>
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
              paywallSkuIds={data?.paywallDetails?.skuIds ?? []}
              scrollToIndexOrOffset={scrollToIndexOrOffset}
              selfId={selfUserId}
              showPaywall={showPaywall}
              onPressGift={() => onPressGift('floating')}
              onPurchaseFailure={onPurchaseFailure}
              onPurchaseStart={onPurchaseStart}
              onPurchaseSuccess={onPurchaseSuccess}
              onReachTop={() => {
                if (!messagePaywallRef.current?.isExpanded)
                  messagePaywallRef.current?.expand();
              }}
              onScrollStart={() => {
                messagePaywallRef.current?.collapse();
              }}
            />
          </Show>
          <Show
            when={
              !!data?.lastMessageDetails &&
              !!data?.lastMessageSender &&
              data?.lastMessageSender !== 0
            }
          >
            <LottieView
              autoPlay
              resizeMode="contain"
              source={require('@lottie/ai-chat/ai-typing.json')}
              style={styles.aiTyping}
            />
          </Show>
          <Show when={suggestionVisible}>
            <View
              style={[
                styles.promptSuggestionWrapper,
                Platform.OS === 'ios' ? { bottom: keyboardHeight } : {},
              ]}
            >
              <PromptSuggestionBox
                chatroomId={chatRoomId}
                conversationId={data?.currentConversationId}
                image={avatarUrl}
                selfUserId={selfUserId}
                type={data?.botType}
                onSendQuestion={() => {
                  setSuggestionVisible(false);
                  onSendMessage();
                }}
              />
            </View>
          </Show>
          <Show
            when={
              optionsVisible && !showPaywall
                ? !!data?.lastMessageDetails
                : false
            }
          >
            {
              <QuickQuestionList
                botType={data?.botType}
                chatroomId={chatRoomId}
                conversationId={data?.currentConversationId}
                manuallyFocusInput={manuallyFocusInput}
                selfUserId={selfUserId}
              />
            }
          </Show>
          {showPaywall ? (
            <MessagePaywall
              ref={messagePaywallRef}
              currentPersona={data?.botType ?? ''}
              paywallSkuIds={data?.paywallDetails?.skuIds[Platform.OS] ?? []}
              onPurchaseFailure={onPurchaseFailure}
              onPurchaseStart={onPurchaseStart}
              onPurchaseSuccess={onPurchaseSuccess}
            />
          ) : (
            <InputBox
              ref={textInputRef}
              isBotChatroom
              botType={data?.botType ?? ''}
              chatRoomId={chatRoomId}
              conversationId={data?.currentConversationId ?? ''}
              isGiftEnabled={data?.isGiftEnabled ?? false}
              selfUserId={selfData?.userId ?? 0}
              onPressGift={() => onPressGift('bottom')}
              onSendMessage={onSendMessage}
            />
          )}
        </KeyboardAdjustableFrame>
        <BottomModal ref={bottomModalRef}>
          <MoreOptionsBottomSheet
            botType={data?.botType}
            clearChat={clearChat}
            onPressAllGifts={onPressAllGifts}
            onPressChangePersona={() => {
              onPressChangePersona('menu');
            }}
          />
        </BottomModal>
        <BottomSheet ref={personaSelectionSheetRef}>
          <PersonaSelectionSheet
            currentPersona={camelize(currentPersona)}
            onChangePersona={onChangePersona}
          />
        </BottomSheet>
        <BottomSheet ref={purchasesSheetRef}>
          <AIPurchaseSheet
            currentPersona={currentPersona ?? ''}
            onPurchaseFailure={onPurchaseFailure}
            onPurchaseStart={onPurchaseStart}
            onPurchaseSuccess={onPurchaseSuccess}
          />
        </BottomSheet>
      </View>
      <View style={[styles.gradient, { paddingTop: Math.max(48, top) }]}>
        <TopNavIconButton
          icon={
            <CrossIcon color={colors.primary.yaleBlue} size={dimensions[6]} />
          }
          onPress={onPressBack}
        />
        <Pressable
          style={styles.avatarHeader}
          onPress={() => {
            onPressChangePersona('top bar');
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              backgroundColor: colors.common.white,
              borderRadius: borderRadii.full,
              justifyContent: 'center',
              alignContent: 'center',
              alignItems: 'center',
            }}
          >
            <FastImage source={{ uri: avatarUrl }} style={styles.avatar} />
          </View>
          <OutlinedText>{name}</OutlinedText>
          <Show when={data?.botType != 'cupid'}>
            <View
              style={{
                transform: [{ rotate: '90deg' }],
              }}
            >
              <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
            </View>
          </Show>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable style={styles.menu} onPress={onPressMenu}>
          <MenuHorizontalIcon
            color={colors.primary.yaleBlue}
            size={dimensions[5]}
          />
        </Pressable>
      </View>
      <Animated.View // Special animatable View
        style={[styles.tooltip, { opacity: fadeAnim.current }]}
      >
        <FastImage
          source={require('@images/ai-bot-screen/persona-tooltip.webp')}
          style={{
            height: 45,
            width: 179,
          }}
        />
      </Animated.View>
      <Modal statusBarTranslucent transparent visible={showLoading}>
        <LoadingModal />
      </Modal>

      {/* error modal */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorMessage as string}
        isModalVisible={errorModalVisivle}
        label="Retry"
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          setErrorModalVisivle(false);
        }}
      />

      {/* success modal */}
      <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle}
        onShow={() => successLottieRef.current?.play()}
      >
        <PaymentSuccessModal
          ref={successLottieRef}
          onAnimationFinish={closeSuccessModal}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default AIChatScreen;
