import * as Crypto from 'expo-crypto';

import {
  AIBotV2Message,
  AIBotV2MessageRaw,
  Persona,
} from '@api/v1/ai-bot/types';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  GestureResponderEvent,
  Image,
  ImageBackground,
  Keyboard,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  AnimatedView,
  ChatGestureDetector,
  ImageSendButton,
  KeyboardAdjustableFrame,
  TimeTag,
} from '../../../ChatMessages/components';
import {
  ArrowIcon,
  BackWithShaftIcon,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  ChatIcon,
  CrossIcon,
  DeleteIcon,
  InfoIcon,
  LanguageIcon,
  MenuHorizontalIcon,
  PrimaryButton,
  Show,
  StyledGradientText,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  CALL_ENDED_FEEDBACK_TOAST_EVENT,
  SELECTED_LANDUAGE_AI_COMPANION_KEY,
} from './constants';
import {
  CallFeedbackModal,
  FeedbackBottomSheet,
  MessageShimmer,
  ThinkingLottie,
} from './components';
import {
  LeftAngleTriangle2,
  RightAngleTriangle,
} from '@components/shapes/Triangle/Triangle';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { borderRadii, colors, dimensions, textVariants } from '@foundation';
import {
  useAIBotV2Personas,
  useAIBotV2SendMutations,
  useCreateaiBotV2ChatroomMutation,
  useFetchAvailableItems,
  useFetchInitData,
  usePaginatedAIBotQuery,
  useSendAIBotCallFeedbackMutation,
  useUpdateLastReadTimeMutation,
  useUserDetailsQuery,
} from '@hooks';
import AnimatedRunningGradientBorder from '../MemeSwipe/components/TwoXProfilesCard/AnimatedBorder';
import { AIBotV2StackParamList } from './types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EventRegister } from 'react-native-event-listeners';
import FastImage from '@d11/react-native-fast-image';
import LanguageSelectionModal from './components/LanguageSelectionModal';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PIAccuracyFeedbackSheet } from '../../../MemePersonalityInsights/components';
import Toast from 'react-native-toast-message';
import { categorizeTimeDifference } from './utils';
import firestore from '@react-native-firebase/firestore';
import { getIsOnSameDay } from '@utils';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withTiming } from 'react-native-reanimated';
import { useOptionalTabBarVisibility } from '../../providers/TabBarVisibilityProvider';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ChatScreen = () => {
  const visibilityContext = useOptionalTabBarVisibility();
  useFocusEffect(
    useCallback(() => {
      if (visibilityContext) {
        visibilityContext.translateY.value = withTiming(150);
      }
      return () => {
        if (visibilityContext) {
          visibilityContext.translateY.value = withTiming(0);
        }
      };
    }, [visibilityContext])
  );

  const selectedStars = useRef(0);
  const { data: userData } = useUserDetailsQuery({});
  const { data: availableItems } = useFetchAvailableItems();
  const selfId = userData?.userId;
  const { data: initData } = useFetchInitData();
  const { data: personaScreenData = [] } = useAIBotV2Personas({});
  const [parentMessage, setParentMessage] = useState<AIBotV2Message | null>(
    null
  );
  const [lastMessageDetails, setLastMessageDetails] =
    useState<AIBotV2Message | null>(null);
  const [chatroomId, setChatroomId] = useState<string | null>(null);
  const { mutate: createAIBotV2ChatroomMutation } =
    useCreateaiBotV2ChatroomMutation({
      onSuccess: (data) => {
        setChatroomId(data);
      },
    });
  const feedbackBottomSheetRef = useRef<BottomSheetRef>(null);
  const route = useRoute<RouteProp<AIBotV2StackParamList, 'ChatScreen'>>();
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const { selectedAgentIndex } = route.params;
  const userName = userData?.firstName ?? '';
  const { top } = useSafeAreaInsets();
  const selectedAgent = personaScreenData?.[selectedAgentIndex];
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const menuModalRef = useRef<BottomModalRef>(null);
  const { mutate: readTimeUpdateMutation } = useUpdateLastReadTimeMutation({});
  const [conversationId, setConversationId] = useState<string | null>(null);
  const suggestionList = []; //removed suggestion list as asked by asif selectedAgent?.messageSuggestions ?? [];
  const [isLanguageSelectionModalVisible, setIsLanguageSelectionModalVisible] =
    useState(false);
  const availableCallDuration =
    availableItems?.itemsAvailable?.aiCallSecond ?? 0;

  const [callFeedbackModalVisible, setCallFeedbackModalVisible] =
    useState(false);

  const { mutate: sendCallFeedbackMutation } = useSendAIBotCallFeedbackMutation(
    {
      onSuccess: () => {
        Toast.show({
          type: 'successToast',
          text1: 'Feedback submitted!',
        });
      },
    }
  );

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
    refetch,
  } = usePaginatedAIBotQuery({
    chatroomId,
    conversationId: conversationId ?? '',
  });
  useEffect(() => {
    if (chatroomId) {
      const unsubscribe = firestore()
        .collection('ai-companion_chatrooms')
        .doc(chatroomId)
        .onSnapshot((snapshot) => {
          if (snapshot && snapshot.exists()) {
            const data = snapshot.data();
            if (data) {
              setLastMessageDetails(data.last_message_details);
              if (conversationId !== data.current_conversation_id) {
                setConversationId(data.current_conversation_id);
                setTimeout(() => {
                  refetch();
                }, 1000);
              }
            }
          }
        });

      return () => unsubscribe();
    }
  }, [chatroomId, conversationId, refetch]);
  const prevMessagesLength = useRef(0);

  const messageData = useMemo(() => {
    if (!messagesData?.pages) return [];
    return messagesData.pages.flat();
  }, [messagesData]);
  // Trigger smooth animation when new messages are added
  useEffect(() => {
    const currentLength = messageData.length;
    if (currentLength > prevMessagesLength.current) {
      LayoutAnimation.configureNext({
        duration: 300,
        create: {
          type: LayoutAnimation.Types.easeInEaseOut,
          property: LayoutAnimation.Properties.opacity,
        },
        update: {
          type: LayoutAnimation.Types.easeInEaseOut,
        },
      });
    }
    prevMessagesLength.current = currentLength;
  }, [messageData.length]);
  const readTimeUpdateTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  useEffect(() => {
    if (!chatroomId) {
      return;
    }
    if (readTimeUpdateTimeout.current) {
      clearTimeout(readTimeUpdateTimeout.current);
    }
    readTimeUpdateTimeout.current = setTimeout(() => {
      readTimeUpdateMutation({
        chatRoomId: chatroomId ?? '',
        isCustomerSupport: false,
        chatroomName: 'ai-companion_chatrooms',
      });
    }, 1000);
    return () => {
      if (readTimeUpdateTimeout.current) {
        clearTimeout(readTimeUpdateTimeout.current);
      }
    };
  }, [chatroomId, messageData?.length, readTimeUpdateMutation]);
  const sentOpenEvent = useRef(false);
  useEffect(() => {
    if (!sentOpenEvent.current && chatroomId && selectedAgent?.personaId) {
      sentOpenEvent.current = true;
      let havePreviousContext = false;
      const context = primitiveStorage.getString(
        MetaInfoStorageKeys.PreviousConversationKey +
          `_${selectedAgent?.personaId}`
      );
      if (context) {
        const jsonContext = JSON.parse(context);
        if (jsonContext.length > 0) {
          havePreviousContext = true;
        }
      }
      havePreviousContext = false;
      const options: string[] = [];
      if (availableItems?.itemsAvailable.aiCallSecond === 0) {
        options.push('get on a call');
      }
      if (havePreviousContext) {
        options.push('resume call');
      } else {
        options.push('call');
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIBotV2,
        eventName: 'Chat Screen Opened',
        properties: {
          chatroom_id: chatroomId ?? '',
          persona_id: selectedAgent?.personaId ?? '',
          remaining_balance: availableItems?.itemsAvailable.aiCallSecond ?? 0,
          balance_unit: 'seconds',
          options: options,
          screen_ab_exp_name: 'ai_companion_monetisation_experiment',
          screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
          screen_ab_platform: 'Growthbook',
          bot_language: selectedLanguageRef.current,
        },
      });
    }
  }, [
    availableItems?.itemsAvailable.aiCallSecond,
    chatroomId,
    selectedAgent?.personaId,
    selectedAgent.hasFreeCallSeconds,
  ]);
  useEffect(() => {
    const listener = EventRegister.on(CALL_ENDED_FEEDBACK_TOAST_EVENT, () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIBotV2,
        eventName: 'Voice Chat Feedback Nudge Appeared',
        properties: {
          screen_ab_exp_name: 'ai_companion_monetisation_experiment',
          screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
          screen_ab_platform: 'Growthbook',
          persona_id: selectedAgent?.personaId ?? '',
          chatroom_id: chatroomId ?? '',
          remaining_balance: availableItems?.itemsAvailable.aiCallSecond ?? 0,
          call_duration:
            primitiveStorage.getNumber(
              MetaInfoStorageKeys.LastAiCallDuration
            ) ?? 0,
          balance_unit: 'seconds',
          bot_language: selectedLanguageRef.current,
        },
      });
      setCallFeedbackModalVisible(true);
    });
    return () => {
      if (typeof listener === 'string') {
        EventRegister.rm(listener);
      }
    };
  }, [
    availableItems?.itemsAvailable.aiCallSecond,
    chatroomId,
    selectedAgent.hasFreeCallSeconds,
    selectedAgent?.personaId,
  ]);

  const handleSubmitFeedback = useCallback(
    (feedbacks: string[]) => {
      if (feedbacks.includes('Other')) {
        setTimeout(() => {
          piAccuracyFeedbackSheetRef.current?.present();
        }, 1000);
      } else {
        sendCallFeedbackMutation({
          conversation_id:
            primitiveStorage.getString(
              MetaInfoStorageKeys.CallConversationId
            ) ?? '',
          persona_id: selectedAgent?.personaId ?? 0,
          feedback_type: 'dislike',
          feedback_reasons: feedbacks,
        });
        Toast.show({
          type: 'successToast',
          text1: `Feedback submitted!`,
          text2: 'Thanks for helping us improve',
        });
        AnalyticsManager.logEvent({
          eventType: EventEnum.AIBotV2,
          eventName: 'Voice Chat Feedback Submitted',
          properties: {
            persona_id: selectedAgent?.personaId ?? '',
            chatroom_id: chatroomId ?? '',
            reasons: feedbacks,
            screen_ab_exp_name: 'ai_companion_monetisation_experiment',
            screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
            screen_ab_platform: 'Growthbook',
            remaining_balance: availableItems?.itemsAvailable.aiCallSecond ?? 0,
            balance_unit: 'seconds',
            selected_stars: selectedStars.current,
            bot_language: selectedLanguageRef.current,
          },
        });
      }
      feedbackBottomSheetRef.current?.dismiss();
    },
    [
      availableItems?.itemsAvailable.aiCallSecond,
      chatroomId,
      selectedAgent.hasFreeCallSeconds,
      selectedAgent?.personaId,
      sendCallFeedbackMutation,
    ]
  );
  const submitCustomFeedback = useCallback(
    (feedback: string) => {
      piAccuracyFeedbackSheetRef.current?.dismiss();
      Toast.show({
        type: 'successToast',
        text1: `Feedback submitted!`,
        text2: 'Thanks for helping us improve',
      });
      sendCallFeedbackMutation({
        conversation_id:
          primitiveStorage.getString(MetaInfoStorageKeys.CallConversationId) ??
          '',
        persona_id: selectedAgent?.personaId ?? 0,
        feedback_type: 'dislike',
        feedback_text: feedback,
        feedback_reasons: ['Other'],
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.AIBotV2,
        eventName: 'Voice Chat Feedback Submitted',
        properties: {
          persona_id: selectedAgent?.personaId ?? '',
          chatroom_id: chatroomId ?? '',
          reasons: feedback,
          screen_ab_exp_name: 'ai_companion_monetisation_experiment',
          screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
          screen_ab_platform: 'Growthbook',
          options: selectedStars.current,
          bot_language: selectedLanguageRef.current,
        },
      });
    },
    [
      chatroomId,
      selectedAgent.hasFreeCallSeconds,
      selectedAgent?.personaId,
      sendCallFeedbackMutation,
    ]
  );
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
        chatroomId: chatroomId || undefined,
        personaId: selectedAgent?.personaId,
        abVariant: selectedAgent?.hasFreeCallSeconds ? 'A' : 'B',
      });
    },
    [
      chatroomId,
      navigation,
      onSwipe,
      selectedAgent?.hasFreeCallSeconds,
      selectedAgent?.personaId,
    ]
  );
  const renderItem = useCallback(
    ({ item, index }: { item: AIBotV2Message; index: number }) => {
      const isBotMessage = !item.sender;
      const isNewDay =
        index < messageData.length &&
        !isBotMessage &&
        !getIsOnSameDay(item.createdAt, messageData[index + 1]?.createdAt ?? 0);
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
          <View style={styles.userMessageWrapper}>
            <RenderUserMessage
              message={item}
              onLongPress={onLongPress}
              onSwipe={onSwipe}
            />
          </View>
        );
      }
      if (isNewDay) {
        messageComponent = (
          <View>
            <View
              style={{
                marginVertical: dimensions[2],
                alignSelf: 'center',
                alignItems: 'center',
              }}
            >
              <TimeTag timestamp={item.createdAt} />
            </View>
            {messageComponent}
          </View>
        );
      }
      if (
        isLastMessage &&
        messageData.length - prevMessagesLength.current === 1
      ) {
        messageComponent = <AnimatedView>{messageComponent}</AnimatedView>;
      }
      return messageComponent;
    },
    [handleLongPress, messageData, onSwipe]
  );

  const ListHeaderComponent = useCallback(
    () => (
      <View>
        <FastImage
          source={require('@images/no-judgement-zone.webp')}
          style={{
            height: 28,
            aspectRatio: 283 / 28,
            position: 'absolute',
            zIndex: 1000,
            alignSelf: 'center',
            top: -14,
          }}
        />
        <AnimatedRunningGradientBorder
          gradientColorsStatic={['#D7EFC5', '#E5F1C5', '#D7EFC5']}
          isAnimated={false}
          strokeWidth={1.2}
          style={{ marginHorizontal: dimensions[4] }}
        >
          <LinearGradient
            colors={['#F4FEED', '#FFFFFF', '#F4FEED']}
            end={{ x: 0, y: 0.5 }}
            locations={[0, 0.5, 1]}
            start={{ x: 1, y: 0.5 }}
            style={styles.listHeaderContainer}
          >
            <View
              style={{
                padding: dimensions[4],
                alignItems: 'center',
                justifyContent: 'center',
                paddingTop: dimensions[7],
              }}
            >
              <FastImage
                source={{ uri: selectedAgent?.personaImage }}
                style={styles.personaImage}
              />
              <View style={styles.listHeaderTextContainer}>
                <View
                  style={{ alignItems: 'center', justifyContent: 'center' }}
                >
                  <StyledGradientText
                    colors={['#4D630C', '#7BA300', '#4D630C']}
                    end={{ x: 1, y: 0 }}
                    start={{ x: 0, y: 0 }}
                    variant="h2"
                  >
                    Hi, {userName}
                  </StyledGradientText>
                </View>
                <StyledText style={styles.listHeaderSubtitle} variant="b2">
                  {selectedAgent?.personalityDetails?.introduction}
                </StyledText>
              </View>
              <View style={styles.infoContainer}>
                <InfoIcon color={colors.typography.onyx} size={dimensions[3]} />
                <StyledText style={styles.infoText} variant="c1-m">
                  This AI can make mistakes
                </StyledText>
              </View>
            </View>
          </LinearGradient>
        </AnimatedRunningGradientBorder>
      </View>
    ),
    [selectedAgent, userName]
  );

  const keyExtractor = useCallback(
    (item: AIBotV2Message) => item.messageId + item.createdAt + item.updatedAt,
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
  const flatListRef = useRef<FlatList<AIBotV2Message>>(null);
  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        if (!selectedLanguageRef.current) {
          setIsLanguageSelectionModalVisible(true);
          invokeAutoCallRef.current = true;
          return;
        }
        navigation.navigate('CallScreen', {
          selectedAgentIndex: selectedAgentIndex,
        });
      }
    },
    [navigation, selectedAgentIndex]
  );
  const selectedLanguageRef = useRef<string>('');
  const invokeAutoCallRef = useRef<boolean>(false);
  useEffect(() => {
    const handleSelectedLanguage = () => {
      AsyncStorage.getItem(SELECTED_LANDUAGE_AI_COMPANION_KEY).then((value) => {
        if (value) {
          selectedLanguageRef.current = value;
        }
      });
    };
    handleSelectedLanguage();
  }, []);
  const handleCalling = useCallback(() => {
    if (availableCallDuration <= 0 && initData?.aiCallStatus === 'PAID') {
      navigation.navigate('Monetization', {
        screen: 'AICallTemplateScreen',
        params: {
          groupType: 'AI_CALL_SECOND',
          isSwipeable: false,
          onSuccess: onSuccessAIPlans,
          source: 'AI Bot Chat Screen',
        },
      });
      return;
    }
    if (!selectedLanguageRef.current) {
      setIsLanguageSelectionModalVisible(true);
      invokeAutoCallRef.current = true;
      return;
    }
    navigation.navigate('CallScreen', {
      selectedAgentIndex: selectedAgentIndex,
    });
    invokeAutoCallRef.current = false;
  }, [
    availableCallDuration,
    initData?.aiCallStatus,
    navigation,
    onSuccessAIPlans,
    selectedAgentIndex,
  ]);
  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';

    const keyboardWillShowListener = Keyboard.addListener(showEvent, () => {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 100);
    });

    return () => {
      keyboardWillShowListener.remove();
    };
  }, []);
  const renderCallTime = useCallback(() => {
    if (
      !selectedAgent?.voiceAgentDetails?.voiceEnabled ||
      !selectedAgent?.voiceAgentDetails?.voiceAgentId ||
      initData?.aiCallStatus === 'DISABLED'
    ) {
      return null;
    }
    const availableCallDuration =
      availableItems?.itemsAvailable.aiCallSecond ?? 0;
    const minutes = Math.floor(availableCallDuration / 60);
    const seconds = availableCallDuration % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(
      seconds
    ).padStart(2, '0')}`;
    const minText = minutes > 1 ? 'mins' : 'min';

    if (availableCallDuration <= 0 && initData?.aiCallStatus === 'PAID') {
      return (
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.typography.vampireBlack,
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: dimensions[2],
            paddingHorizontal: dimensions[5],
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <FastImage
              source={require('@images/call_with_gradient.webp')}
              style={{
                width: dimensions[4],
                height: dimensions[4],
                marginRight: dimensions[2],
              }}
            />
            <StyledText style={{ color: colors.typography.typoWhite }}>
              {formattedTime}{' '}
              <StyledText
                style={{ color: colors.typography.typoWhite }}
                variant="b2-m"
              >
                {minText} left
              </StyledText>
            </StyledText>
          </View>
          <Pressable
            style={{ flexDirection: 'row', alignItems: 'center' }}
            onPress={() => {
              handleCalling();
              AnalyticsManager.logEvent({
                eventType: EventEnum.AIBotV2,
                eventName: 'Chat Screen Get on a Call CTA',
                properties: {
                  persona_id: selectedAgent?.personaId ?? 0,
                  agent_id:
                    selectedAgent?.voiceAgentDetails?.voiceAgentId ?? '',
                  screen_ab_exp_name: 'ai_companion_monetisation_experiment',
                  screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                    ? 'A'
                    : 'B',
                  screen_ab_platform: 'Growthbook',
                  bot_language: selectedLanguageRef.current,
                },
              });
            }}
          >
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              Get on a call
            </StyledText>
            <View style={{ width: dimensions[1] }} />
            <ArrowIcon
              color={colors.background.tidalGreen}
              size={dimensions[2.5]}
              strokeWidth={3}
            />
          </Pressable>
        </View>
      );
    } else if (initData?.aiCallStatus === 'PAID') {
      return (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: dimensions[2],
            paddingHorizontal: dimensions[5],
            backgroundColor: colors.background.white,
            borderWidth: 1.2,
            borderColor: colors.divider.dividerWhiteDiv,
          }}
        >
          <Pressable
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              flex: 1,
              justifyContent: 'center',
            }}
            onPress={() => {
              navigation.navigate('Monetization', {
                screen: 'AICallTemplateScreen',
                params: {
                  groupType: 'AI_CALL_SECOND',
                  isSwipeable: false,
                  source: 'AI Bot Chat Screen',
                },
              });
            }}
          >
            <FastImage
              source={require('@images/call_with_gradient.webp')}
              style={{
                width: dimensions[4],
                height: dimensions[4],
                marginRight: dimensions[2],
              }}
            />
            <StyledText style={{ color: colors.primary.yaleBlue }}>
              {formattedTime}{' '}
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b2-m"
              >
                {minText} left
              </StyledText>
            </StyledText>
          </Pressable>
        </View>
      );
    }
  }, [
    availableItems?.itemsAvailable.aiCallSecond,
    handleCalling,
    initData?.aiCallStatus,
    navigation,
    selectedAgent.hasFreeCallSeconds,
    selectedAgent?.personaId,
    selectedAgent?.voiceAgentDetails?.voiceAgentId,
    selectedAgent?.voiceAgentDetails?.voiceEnabled,
  ]);
  const clearAllChats = useCallback(async () => {
    if (!chatroomId) return;
    await firestore()
      .collection('ai-companion_chatrooms')
      .doc(chatroomId)
      .update({
        current_conversation_id: Crypto.randomUUID(),
        last_message_details: null,
      });
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIBotV2,
      eventName: 'Clear All Chats',
      properties: {
        chatroom_id: chatroomId ?? '',
        personaId: selectedAgent?.personaId ?? '',
        bot_language: selectedLanguageRef.current,
      },
    });
    menuModalRef.current?.dismiss();
  }, [chatroomId, selectedAgent?.personaId]);
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.headerContainer,
          {
            paddingTop: top,
          },
        ]}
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
          onPress={() => {
            if (readTimeUpdateTimeout.current) {
              clearTimeout(readTimeUpdateTimeout.current);
            }
            readTimeUpdateMutation({
              chatRoomId: chatroomId ?? '',
              isCustomerSupport: false,
              chatroomName: 'ai-companion_chatrooms',
            });
            navigation.goBack();
          }}
        />
        <View>
          <View
            style={{
              position: 'absolute',
              right: dimensions[3],
              top: dimensions[1],
              zIndex: 1,
              borderWidth: 2,
              borderColor: colors.common.white,
              borderRadius: borderRadii.full,
            }}
          >
            <View
              style={{
                height: dimensions[2],
                width: dimensions[2],
                borderRadius: borderRadii.full,
                backgroundColor: colors.semantics.aquaGreen,
              }}
            />
          </View>
          <FastImage
            source={{ uri: selectedAgent?.personaImage }}
            style={styles.headerPersonaImage}
          />
        </View>
        <View style={styles.headerPersonaContainer}>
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
        <TouchableOpacity
          hitSlop={24}
          style={{ transform: [{ rotate: '90deg' }] }}
          onPress={() => {
            menuModalRef.current?.present();
          }}
        >
          <MenuHorizontalIcon
            color={colors.primary.yaleBlue}
            size={dimensions[5]}
          />
        </TouchableOpacity>
      </View>
      {renderCallTime()}
      <KeyboardAdjustableFrame style={{ flex: 1 }}>
        <ImageBackground
          source={require('@images/ai-bot-screen/ai-bot-chatroom-bg.webp')}
          style={styles.backgroundImage}
        >
          {isLoading ? (
            <>
              <MessageShimmer />
              <MessageShimmer />
              <MessageShimmer />
              <MessageShimmer />
              <MessageShimmer />
              <MessageShimmer />
              <MessageShimmer />
            </>
          ) : (
            <>
              {!!isFetchingNextPage && (
                <View style={styles.loadMoreContainer}>
                  <ActivityIndicator
                    color={colors.primary.yaleBlue}
                    size="small"
                  />
                </View>
              )}
              {!messageData.length ? (
                <View
                  style={{
                    flex: 1 / 1.2,
                    alignItems: 'center',
                    justifyContent: 'space-around',
                  }}
                >
                  <ListHeaderComponent />
                </View>
              ) : (
                <FlatList<AIBotV2Message>
                  ref={flatListRef}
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
                        !!lastMessageDetails &&
                        lastMessageDetails?.sender == selfId
                      }
                    >
                      <ThinkingLottie />
                    </Show>
                  }
                  contentContainerStyle={{
                    paddingTop: dimensions[30],
                  }}
                  onEndReached={handleLoadMore}
                  onEndReachedThreshold={0.5}
                />
              )}
            </>
          )}
          <FooterComponent
            chatroomId={chatroomId ?? ''}
            handleCalling={handleCalling}
            isLoading={isLoading}
            parentMessage={parentMessage}
            removeParentMessage={removeParentMessage}
            selectedAgent={selectedAgent}
            suggestionList={suggestionList}
            isCallingEnabled={
              !!selectedAgent?.voiceAgentDetails?.voiceEnabled &&
              !!selectedAgent?.voiceAgentDetails?.voiceAgentId &&
              initData?.aiCallStatus !== 'DISABLED'
            }
          />
        </ImageBackground>
      </KeyboardAdjustableFrame>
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
          onBackPress={() => {
            piAccuracyFeedbackSheetRef.current?.dismiss();
            setTimeout(() => {
              feedbackBottomSheetRef.current?.present();
            }, 1000);
          }}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        visible={callFeedbackModalVisible}
      >
        <CallFeedbackModal
          agentProfilePhoto={selectedAgent?.personaImage ?? ''}
          isCallFree={initData?.aiCallStatus === 'FREE'}
          remainingCallDuration={
            availableItems?.itemsAvailable?.aiCallSecond ?? 0
          }
          onDismiss={() => {
            setCallFeedbackModalVisible(false);
          }}
          onSubmit={({ like, stars }) => {
            selectedStars.current = stars;
            setCallFeedbackModalVisible(false);
            if (like) {
              AnalyticsManager.logEvent({
                eventType: EventEnum.AIBotV2,
                eventName: 'Voice Chat Feedback Submitted',
                properties: {
                  persona_id: selectedAgent?.personaId ?? '',
                  screen_ab_exp_name: 'ai_companion_monetisation_experiment',
                  screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                    ? 'A'
                    : 'B',
                  screen_ab_platform: 'Growthbook',
                  option: selectedStars.current,
                  bot_language: selectedLanguageRef.current,
                },
              });
              sendCallFeedbackMutation({
                conversation_id:
                  primitiveStorage.getString(
                    MetaInfoStorageKeys.CallConversationId
                  ) ?? '',
                persona_id: selectedAgent?.personaId ?? 0,
                feedback_type: like ? 'like' : 'dislike',
              });
            } else {
              feedbackBottomSheetRef.current?.present();
            }
          }}
        />
      </Modal>
      <BottomModal ref={menuModalRef}>
        <View
          style={{
            backgroundColor: colors.background.white,
            padding: dimensions[5],
            paddingTop: messageData.length > 0 ? undefined : dimensions[2],
            borderRadius: borderRadii.lg,
          }}
        >
          <Pressable
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderBottomColor: colors.divider.dividerBlueDiv,
              borderBottomWidth: messageData.length > 0 ? 1 : 0,
              paddingBottom: messageData.length > 0 ? dimensions[4] : 0,
              paddingTop: messageData.length > 0 ? 0 : dimensions[3],
            }}
            onPress={() => {
              menuModalRef.current?.dismiss();
              setTimeout(() => {
                setIsLanguageSelectionModalVisible(true);
              }, 500);
            }}
          >
            <LanguageIcon
              color={colors.primary.yaleBlue}
              size={dimensions[5]}
            />
            <View style={{ width: dimensions[2] }} />
            <StyledText variant="h4">Choose primary language</StyledText>
          </Pressable>
          {messageData.length > 0 && (
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: dimensions[4],
              }}
              onPress={clearAllChats}
            >
              <DeleteIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
              <View style={{ width: dimensions[2] }} />
              <StyledText variant="h4">Clear all chats</StyledText>
            </Pressable>
          )}
        </View>
      </BottomModal>
      <Modal transparent visible={isLanguageSelectionModalVisible}>
        <LanguageSelectionModal
          onSelectLanguage={(language) => {
            selectedLanguageRef.current = language;
            setIsLanguageSelectionModalVisible(false);
            if (invokeAutoCallRef.current) {
              setTimeout(() => {
                handleCalling();
              }, 1000);
            }
          }}
        />
      </Modal>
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
    handleCalling,
    isLoading,
  }: {
    suggestionList: string[];
    isCallingEnabled: boolean;
    chatroomId: string;
    selectedAgent: Persona;
    parentMessage: AIBotV2Message | null;
    removeParentMessage: () => void;
    handleCalling: () => void;
    isLoading: boolean;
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
    const [keyboardVisible, setKeyboardVisible] = useState<boolean>(false);

    const buttonViewOpacity = useRef(new Animated.Value(1)).current;

    const sendButtonOpacity = useRef(new Animated.Value(0)).current;
    const sendButtonScale = useRef(new Animated.Value(0.5)).current;

    const callButtonOpacity = useRef(new Animated.Value(1)).current;
    const callButtonScale = useRef(new Animated.Value(1)).current;
    useEffect(() => {
      if (parentMessage?.messageId) {
        textInputRef.current?.focus();
      }
    }, [parentMessage?.messageId]);
    useEffect(() => {
      if (chatroomId) {
        const unsubscribe = firestore()
          .collection('ai-companion_chatrooms')
          .doc(chatroomId)
          .onSnapshot((snapshot) => {
            if (snapshot && snapshot.exists()) {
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
          AnalyticsManager.logEvent({
            eventType: EventEnum.AIBotV2,
            eventName: 'Copy Message',
            properties: {
              is_bot_message: !message.sender,
              persona_id: selectedAgent?.personaId,
              text: message?.content?.text || '',
              screen_ab_exp_name: 'ai_companion_monetisation_experiment',
              screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                ? 'A'
                : 'B',
              screen_ab_platform: 'Growthbook',
            },
          });
        }
      );
      return () => {
        EventRegister.removeEventListener(listner as string);
      };
    }, [selectedAgent.hasFreeCallSeconds, selectedAgent?.personaId]);
    useEffect(() => {
      const showEvent =
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvent =
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

      const keyboardWillShowListener = Keyboard.addListener(
        showEvent,
        (event) => {
          setKeyboardVisible(true);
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
          setKeyboardVisible(false);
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
      setChatMessage(text);
    }, []);

    const getImageMessagePayload = useCallback(
      ({ imagePath }: { imagePath: string }) => {
        const messagePayload: AIBotV2MessageRaw = {
          chatroom_id: chatroomId,
          content: {
            text: null,
            media: [
              {
                url: imagePath,
                type: 'image',
                thumbnail_url: imagePath,
                is_deleted: false,
              },
            ],
          },
          content_type: 'media',
          message_id: Crypto.randomUUID(),
          type: 'media',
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
        selectedAgent?.personaId,
        selectedAgent?.personalityDetails?.personaType,
        userId,
      ]
    );

    const sendImage = useCallback(
      (imagePath: string) => {
        const messagePayload = getImageMessagePayload({ imagePath });
        console.log('messagePayload', messagePayload);
        if (messagePayload) {
          sendMessageMutation({ message: messagePayload });
        }
      },
      [getImageMessagePayload, sendMessageMutation]
    );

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
              original_message: parentMessage ?? undefined,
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
    const sendTextMessage = useCallback(
      (text: string) => {
        const messagePayload = getMessagePayload(text ?? chatMessage);
        if (messagePayload) {
          sendMessageMutation({ message: messagePayload });
          setChatMessage('');
          setTimeout(() => {
            textInputRef.current?.clear();
          }, 500);
          AnalyticsManager.logEvent({
            eventType: EventEnum.AIBotV2,
            eventName: 'Message Sent',
            properties: {
              chatroom_id: chatroomId ?? '',
              persona_id: selectedAgent?.personaId ?? '',
              message: messagePayload,
              screen_ab_exp_name: 'ai_companion_monetisation_experiment',
              screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                ? 'A'
                : 'B',
              screen_ab_platform: 'Growthbook',
            },
          });
          removeParentMessage();
        }
      },
      [
        chatMessage,
        chatroomId,
        getMessagePayload,
        removeParentMessage,
        selectedAgent.hasFreeCallSeconds,
        selectedAgent?.personaId,
        sendMessageMutation,
      ]
    );
    useEffect(() => {
      if (parentMessage?.content?.text) {
        setStartChatting(true);
      }
    }, [parentMessage?.content?.text, setStartChatting]);
    const havePreviousContext = useMemo(() => {
      const context = primitiveStorage.getString(
        MetaInfoStorageKeys.PreviousConversationKey +
          `_${selectedAgent?.personaId}`
      );
      if (context) {
        const jsonContext = JSON.parse(context);
        if (jsonContext.length > 0) {
          return true;
        }
      }
      return false;
    }, [selectedAgent?.personaId]);
    return (
      <Animated.View
        style={[
          styles.footerAnimatedContainer,
          {
            paddingBottom:
              bottom + (Platform.OS === 'android' ? dimensions[2] : 0),
          },
        ]}
      >
        {!keyboardVisible && suggestionList.length > 0 && (
          <ScrollView
            horizontal
            contentContainerStyle={styles.suggestionScrollContent}
            showsHorizontalScrollIndicator={false}
          >
            {suggestionList.map((suggestion, index) => {
              return (
                <TouchableOpacity
                  key={index.toString() + suggestion}
                  disabled={isLoading}
                  style={styles.suggestionChip}
                  onPress={() => {
                    sendTextMessage(suggestion);
                  }}
                >
                  <StyledText style={styles.suggestionChipText} variant="c1-m">
                    {suggestion}
                  </StyledText>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              disabled={isLoading}
              style={styles.suggestionChipActive}
              onPress={handleStartChatting}
            >
              <StyledText
                style={styles.suggestionChipActiveText}
                variant="c1-m"
              >
                Use your brain! 🤌🏻
              </StyledText>
            </TouchableOpacity>
          </ScrollView>
        )}
        {!startChatting ? (
          <Animated.View
            style={[
              styles.buttonViewContainer,
              {
                opacity: buttonViewOpacity,
              },
            ]}
          >
            <PrimaryButton
              borderWidth={1.2}
              icon={<ChatIcon />}
              isDisabled={isLoading}
              label={'Ask anything'}
              size={'lgStreach'}
              textColor={colors.typography.tDisabled}
              variant={'white'}
              wrapperStyle={styles.askButtonBorder}
              onPress={() => {
                handleStartChatting();
                AnalyticsManager.logEvent({
                  eventType: EventEnum.AIBotV2,
                  eventName: 'Chat Screen Quick Action Button',
                  properties: {
                    persona_id: selectedAgent?.personaId ?? '',
                    chatroom_id: chatroomId ?? '',
                    type: 'chat',
                    screen_ab_exp_name: 'ai_companion_monetisation_experiment',
                    screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                      ? 'A'
                      : 'B',
                    screen_ab_platform: 'Growthbook',
                  },
                });
              }}
            />
            {!!isCallingEnabled && (
              <>
                <View style={styles.buttonSpacer} />
                <PrimaryButton
                  borderWidth={0}
                  isDisabled={isLoading}
                  label={'Call'}
                  size={'lgStreach'}
                  variant={'aquaGreen'}
                  icon={
                    <Image
                      source={require('@images/invite-crush/call.webp')}
                      style={styles.callButtonImage}
                    />
                  }
                  onPress={() => {
                    handleCalling();
                    AnalyticsManager.logEvent({
                      eventType: EventEnum.AIBotV2,
                      eventName: 'Chat Screen Quick Action Button',
                      properties: {
                        persona_id: selectedAgent?.personaId ?? '',
                        chatroom_id: chatroomId ?? '',
                        type: havePreviousContext ? 'resume_call' : 'call',
                        screen_ab_exp_name:
                          'ai_companion_monetisation_experiment',
                        screen_ab_exp_variant: selectedAgent.hasFreeCallSeconds
                          ? 'A'
                          : 'B',
                        screen_ab_platform: 'Growthbook',
                      },
                    });
                  }}
                />
              </>
            )}
          </Animated.View>
        ) : (
          <Animated.View style={styles.inputViewContainer}>
            <View style={styles.inputRowContainer}>
              <View style={styles.inputBorder}>
                <Show when={!!parentMessage}>
                  <View style={styles.parentMessageContainer}>
                    <View style={styles.parentMessageContent}>
                      <StyledText
                        style={styles.parentMessageLabel}
                        variant="b2-m"
                      >
                        {parentMessage?.sender ? 'You' : 'AI'}
                      </StyledText>
                      <StyledText
                        numberOfLines={2}
                        style={styles.parentMessageText}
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
                  <View
                    style={{
                      backgroundColor: colors.divider.dividerBlueDiv,
                      height: 1,
                      width: '100%',
                      marginTop: dimensions[2],
                      marginBottom: dimensions[4],
                    }}
                  />
                </Show>
                <View style={styles.inputInnerRow}>
                  <TextInput
                    ref={textInputRef}
                    multiline
                    allowFontScaling={false}
                    placeholder="Ask anything..."
                    placeholderTextColor={colors.typography.tDisabled}
                    value={chatMessage}
                    style={[
                      styles.textInputStyle,
                      {
                        maxHeight:
                          MAX_LINES * inputTextVariant.lineHeight +
                          (inputTextVariant.lineHeight -
                            inputTextVariant.fontSize),
                      },
                    ]}
                    onChangeText={handleChangeChatMessage}
                    onEndEditing={blurHandler}
                  />
                  {chatMessage.length == 0 ? (
                    <Pressable>
                      <ImageSendButton
                        multiplePhotosEnabled={false}
                        viewOnceEnabled={false}
                        onSend={(imagePath) => {
                          const path = Array.isArray(imagePath)
                            ? imagePath[0]
                            : imagePath;
                          if (path) sendImage(path);
                        }}
                      />
                    </Pressable>
                  ) : (
                    <Animated.View
                      pointerEvents={chatMessage.length > 0 ? 'auto' : 'none'}
                      style={[
                        styles.sendButtonContainer,
                        {
                          opacity: sendButtonOpacity,
                          transform: [{ scale: sendButtonScale }],
                        },
                      ]}
                    >
                      <Pressable
                        hitSlop={dimensions[2]}
                        style={styles.sendButtonInner}
                        onPress={() => sendTextMessage(chatMessage)}
                      >
                        <FastImage
                          source={require('@images/chat-screen/sendbutton.webp')}
                          style={styles.sendButtonImage}
                        />
                      </Pressable>
                    </Animated.View>
                  )}
                </View>
              </View>
              {!!shouldShowCallButton && !!isCallingEnabled ? (
                <Animated.View
                  style={{
                    opacity: callButtonOpacity,
                    transform: [{ scale: callButtonScale }],
                  }}
                >
                  <TouchableOpacity
                    style={styles.callButtonAnimated}
                    onPress={() => {
                      handleCalling();
                      AnalyticsManager.logEvent({
                        eventType: EventEnum.AIBotV2,
                        eventName: 'Chat Screen Call CTA',
                        properties: {
                          persona_id: selectedAgent?.personaId ?? '',
                          chatroom_id: chatroomId ?? '',
                          type: 'call',
                          screen_ab_exp_name:
                            'ai_companion_monetisation_experiment',
                          screen_ab_exp_variant:
                            selectedAgent.hasFreeCallSeconds ? 'A' : 'B',
                          screen_ab_platform: 'Growthbook',
                        },
                      });
                    }}
                  >
                    <Image
                      source={require('@images/invite-crush/call.webp')}
                      style={styles.callButtonImage}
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
        <View style={styles.botMessageRow}>
          <View style={styles.botTriangleContainer}>
            <LeftAngleTriangle2 size={dimensions[3.5]} />
          </View>
          <Pressable
            ref={viewRef}
            style={styles.botMessageBubble}
            onLongPress={handleLongPress}
          >
            <StyledText variant="b2-m">
              {' '}
              {message.content?.text || ''}
            </StyledText>
            <View style={styles.messageTimeContainer}>
              <StyledText style={styles.messageTime} variant="c1-m">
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
        <View style={styles.userMessageRow}>
          <View style={styles.userTriangleContainer}>
            <RightAngleTriangle
              color={colors.background.white}
              size={dimensions[3]}
            />
          </View>
          <Pressable
            ref={viewRef}
            style={styles.userMessageBubble}
            onLongPress={handleLongPress}
          >
            {(message.content?.media?.length ?? 0) > 0 && (
              <FastImage
                resizeMode="cover"
                source={{ uri: message.content?.media?.[0]?.url }}
                style={{ height: 200, width: 200 }}
              />
            )}
            {message.type === 'reply' && (
              <View style={styles.replyPreviewContainer}>
                <StyledText numberOfLines={2} style={styles.replyPreviewText}>
                  {message.meta?.reply?.originalMessage?.content?.text}
                </StyledText>
              </View>
            )}
            <StyledText variant="b2-m">
              {' '}
              {message.content?.text || ''}
            </StyledText>
            <View style={styles.messageTimeContainer}>
              <StyledText style={styles.messageTime} variant="c1-m">
                {categorizeTimeDifference(message.createdAt)}
              </StyledText>
            </View>
          </Pressable>
        </View>
      </ChatGestureDetector>
    );
  }
);
