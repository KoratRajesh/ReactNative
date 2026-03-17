import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';

import {
  AIAssistantResponseBottomSheet,
  ActivateReadReceiptsModal,
  BottomMenuSheetContent,
  CoachBottomSheet,
  DateSafetyModal,
  DatingCoachChatNudge,
  DeletedBottomMenuSheetContent,
  InputBox,
  InstagramFollowContainer,
  MessageList,
  PickupLineBottomSheetWrapper,
  ReadReceiptContainer,
  ReadReceiptGuide,
  SchmoozeSafetyBox,
  TextInputBottomSheet,
  UnavailableReadReceiptInfo,
  UnmatchBottomSheetContent,
  WeMetGuide,
} from './components';
import {
  Alert,
  BackHandler,
  Dimensions,
  Keyboard,
  Modal,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CenterModal,
  LoadingModal,
  MenuHorizontalIcon,
  ScreenFrame,
  SettingsIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { ChatRoomUser, PurchasableGroupTypes } from '@types';
import {
  KeyboardAdjustableFrame,
  MessagesPageHeader,
  TapToRevealSheet,
} from '../../components';
import {
  LONG_PRESS_LOTTIE_URI,
  SHOW_COPILOT_VIEW_KEY,
  USER_CAME_COUNT,
} from './components/Genie/constants';
import {
  MetFeedbackSheet,
  NotMetSheet,
  PauseAccountSheet,
  ReportProfileSheets,
  WeMetQuestionSheet,
} from '@navigation/flows/Common';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ReportFnProps,
  ReportSheetRef,
} from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import {
  borderRadii,
  borderWidths,
  colors,
  constants,
  dimensions,
} from '@foundation';
import {
  useAIChatAssistantMessagesQuery,
  useActivateChatroomReadReceiptMutation,
  useAppAssets,
  useArchiveChatRoomMutation,
  useAskAssistantMutation,
  useBlockUserMutation,
  useChatMessagesQuery,
  useChatRoomDetailsQuery,
  useFetchAvailableItems,
  useFetchInitData,
  useGenieActionMutation,
  useHideReadReceiptContainerMutation,
  useIgnoreCatfishMutation,
  useInitDataMutation,
  useOtherUserDetailsQuery,
  useSendSwiggyValentineRewardsMessage,
  useUpdateLastReadTimeMutation,
  useWeMetMutation,
} from '@hooks';

import { AIHelperCallbackEnum } from '../SelectedChatMessage/components/ReportMenuOption/types';
import { ActionType } from './components/Genie/types';
import AnimatedLottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlockUserMeta } from '@api/v1/users/block/types';
import Clipboard from '@react-native-clipboard/clipboard';
import CouponDetails from '../../components/Swiggy/CouponDetails';
import FastImage from '@d11/react-native-fast-image';
import { FlashListRef } from '@shopify/flash-list';
import { NewGenieView } from './components/Genie';
import { PreferenceTypes } from '../../../Preferences/types';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import type { Props } from './types';
import { ReadReceiptOption } from './components/Message/types';
import { ReplyOnSectionContext } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/CardContent/CardContent';
import { StackActions } from '@react-navigation/native';
import SuspiciousActivityPrompt from './components/SuspiciousActivityPrompt/SuspiciousActivityPrompt';
import { TabView } from 'react-native-tab-view';
import Toast from 'react-native-toast-message';
import firestore from '@react-native-firebase/firestore';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { useBothUserDetails } from './hooks';
import useHideReadReceiptSecondNudgeMutation from '@hooks/chatData/useHideReadReceiptSecondNudgeMutation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GeneiV2 from './components/Genie/GeneiV2';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

const MIN_BOTTOM_PADDING = dimensions[5];

// TODO: Handle case of archived/deleted chatrooms.
const NonCSChatMessagesListScreen = ({ navigation, route }: Props) => {
  const [actionType, setActionType] = useState<AIHelperCallbackEnum>();
  const [messageId, setMessageId] = useState<string>();
  const [prefilledInput, setPrefilledInput] = useState('');
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
  };
  const wrapperTopStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };
  const screenHeight = Dimensions.get('window').height;
  const genieTranslateY = useSharedValue(screenHeight);
  const genieAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: genieTranslateY.value }],
  }));

  const copiedTextRef = useRef<string>('');
  const copiedSuggestionIdRef = useRef<string>('');
  const copiedRequestIdRef = useRef<string>('');
  const copiedResponseGroupIdRef = useRef<string>('');
  const copiedGroupClassRef = useRef<string>('');
  const [index, setIndex] = useState(route.params.selectedTab ?? 0);
  const routes = useMemo(
    () => [
      { key: 'chat', title: 'Chat' },
      { key: 'askAI', title: 'Dating coach' },
    ],
    []
  );

  const { data: purchasedItems } = useFetchAvailableItems();
  const readReceiptBalance = useMemo(() => {
    return purchasedItems?.itemsAvailable.readReceipt ?? 0;
  }, [purchasedItems?.itemsAvailable.readReceipt]);

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();

  const chatRoomId = route.params.chatRoomId;
  const { data, isLoading: chatRoomDetailsLoading } = useChatRoomDetailsQuery({
    roomId: chatRoomId,
  });
  const lastMessage = route.params.lastMessage;
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const bottomMenuSheetRef = useRef<BottomModalRef>(null);
  const deletedBottomMenuSheetRef = useRef<BottomModalRef>(null);
  const unmatchSheetRef = useRef<BottomSheetRef>(null);
  const reportProfileRef = useRef<ReportSheetRef>(null);
  const [showReadReceiptUnavailableModal, setShowReadReceiptUnavailableModal] =
    useState(false);

  const coachBottomSheetRef = useRef<BottomSheetRef>(null);
  const pickupLineBottomSheetRef = useRef<BottomSheetRef>(null);
  const textInputBottomSheetRef = useRef<BottomSheetRef>(null);
  const aiAssistantResponseBottomSheetRef = useRef<BottomSheetRef>(null);

  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onMutate: () => {
      bottomMenuSheetRef.current?.dismiss();
      unmatchSheetRef.current?.dismiss();
      deletedBottomMenuSheetRef.current?.dismiss();
      setTimeout(() => {
        if (navigation.canGoBack()) {
          if (route.params.fromSchmoozedYou) {
            navigation.navigate('Home', { screen: 'SchmoozedYou' });
          } else {
            navigation.goBack();
            markSeenPickupLineNudge();
          }
        }
      }, 500);
      return true;
    },
  });
  const newGenieViewRef = useRef<{
    getMessages: () => unknown;
    onActionSelected: (type: ActionType) => void;
  }>(null);
  const { mutateAsync: activateReadReceipts } =
    useActivateChatroomReadReceiptMutation({});

  const { mutate: archiveMutate } = useArchiveChatRoomMutation();

  const { mutate: initData } = useInitDataMutation();
  const { mutateAsync } = useSendSwiggyValentineRewardsMessage({});
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: swiggyCampaign } = useFetchInitData({
    select: (data) => data.swiggyValentinesCampaignDetails,
  });
  const { mutate: genieActionMutate } = useGenieActionMutation();
  const couponDetailsRef = useRef<BottomSheetRef>(null);
  const tapToRevealSheetRef = useRef<BottomSheetRef>(null);
  const isOfferActive = swiggyCampaign?.isOfferActive ?? false;
  const [messageCount, setMessageCount] = useState(0);
  const minMessageCount = swiggyCampaign?.minMessageCount ?? 55;
  const maxLimitPerUser = swiggyCampaign?.maxLimitPerUser ?? 0;
  // const maxLimitPerDay = swiggyCampaign?.maxLimitPerDay ?? 0;
  const today = useMemo(() => new Date().toISOString().split('T')[0], []); // Memoized Today's date in YYYY-MM-DD format

  const openSchmoozeAI = route.params.openSchmoozeAI ?? false;
  const fromRouteOpenSchmoozeAI = useRef(false);

  useEffect(() => {
    if (!fromRouteOpenSchmoozeAI.current && openSchmoozeAI) {
      fromRouteOpenSchmoozeAI.current = true;
      Keyboard.dismiss();
      pickupLineBottomSheetRef.current?.present();
    }
  }, [openSchmoozeAI]);

  // const getMessageCount = async () => {
  //   try {
  //     const messagesCollection = await firestore()
  //       .collection('chatrooms_v2')
  //       .doc(chatRoomId)
  //       .collection('chats')
  //       .where('sender', '!=', 0)
  //       .count();
  //     const count = (await messagesCollection.get()).data().count;
  //     console.log(
  //       'Total messages:',
  //       (await messagesCollection.get()).data().count
  //     );
  //     return count;
  //   } catch (error) {
  //     console.error('Error fetching message count:', error);
  //     return 0;
  //   }
  // };

  useEffect(() => {
    if (isOfferActive) {
      // Firestore real-time listener
      const unsubscribe = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId)
        .collection('chats')
        .where('sender', '!=', 0)
        .onSnapshot((snapshot) => {
          setMessageCount(snapshot.size);
        });
      return () => unsubscribe();
    }
  }, [chatRoomId, isOfferActive]);

  const callAPI = useCallback(async () => {
    if (!userAppConfig?.swiggyFirstCouponApiCall) {
      await mutateAsync({});
      initData({ swiggyFirstCouponApiCall: true });
    }
  }, [initData, mutateAsync, userAppConfig?.swiggyFirstCouponApiCall]);

  const setSwiggyChatId = useCallback(async () => {
    initData({
      swiggyCouponChatIds: [
        ...(userAppConfig?.swiggyCouponChatIds ?? []),
        chatRoomId,
      ],
    });
  }, [chatRoomId, initData, userAppConfig?.swiggyCouponChatIds]);
  const isDeleted =
    (data?.invisibleToUserIds?.length ?? 0) > 0 || data?.isClosed;
  const setSwiggyDate = useCallback(async () => {
    initData({
      swiggyCampaignShownDate: today,
    });
  }, [initData, today]);

  useEffect(() => {
    if (
      isOfferActive &&
      (userAppConfig?.swiggyCouponChatIds.length ?? 0) < maxLimitPerUser &&
      !userAppConfig?.swiggyCouponChatIds.includes(chatRoomId) &&
      userAppConfig?.swiggyCampaignShownDate !== today &&
      messageCount >= minMessageCount &&
      !isDeleted
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SwiggyCoupon,
        eventName: 'Coupon shown',
      });
      tapToRevealSheetRef.current?.present();
      callAPI();
      setSwiggyChatId();
      setSwiggyDate();
    }
  }, [
    isOfferActive,
    chatRoomId,
    maxLimitPerUser,
    messageCount,
    minMessageCount,
    today,
    userAppConfig?.swiggyCampaignShownDate,
    userAppConfig?.swiggyCouponChatIds,
    callAPI,
    setSwiggyChatId,
    setSwiggyDate,
    isDeleted,
  ]);

  const onHowToRedeemPress = useCallback(() => {
    tapToRevealSheetRef.current?.dismiss();
    setTimeout(() => {
      couponDetailsRef.current?.present();
    }, 400);
  }, []);

  const onDismissTapToRevealSheet = useCallback(() => {
    Toast.show({
      type: 'customToast',
      autoHide: false,
      props: {
        imageSource: require('@images/interventions/coupon-icon.webp'),
      },
      text1: 'Your Swiggy coupon is saved in the chats section.',
    });
  }, []);

  const [sessionId, setSessionId] = useState(
    Crypto?.randomUUID() || Math.random().toString()
  );

  const [aiAssistantSessionId, setAIAssistantSessionId] = useState(
    Crypto?.randomUUID() || Math.random().toString()
  );
  const { mutate: initDataMutate } = useInitDataMutation();

  const { mutate: ignoreMutate } = useIgnoreCatfishMutation();

  const { mutate: weMetMutate } = useWeMetMutation();
  const { mutate: hideReadReceiptContainerMutate } =
    useHideReadReceiptContainerMutation();
  const { mutate: hideReadReceiptSecondNudgeMutate } =
    useHideReadReceiptSecondNudgeMutation();
  const [isDateSafetyModalVisible, setIsDateSafetyModalVisible] =
    useState(false);

  const { selfData, userList } = useBothUserDetails(chatRoomId);
  const otherChatroomUser = useMemo(
    () =>
      userList?.filter(
        (user) => user.userId !== selfData?.userId
      ) as ChatRoomUser[],
    [userList, selfData]
  );
  const otherUserData = useMemo(
    () =>
      otherChatroomUser && otherChatroomUser.length > 0
        ? otherChatroomUser[0]
        : null,
    [otherChatroomUser]
  );
  const selfUserData = useMemo(
    () =>
      userList?.filter(
        (user) => user.userId === selfData?.userId
      ) as ChatRoomUser[],
    [userList, selfData]
  );

  const selfUserId = selfData?.userId ?? -1;
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';
  const [canBuyReadReceipt, setCanBuyReadReceipt] = useState(false);

  const rematchInfo = useMemo(() => {
    const activatedRematch = data?.activatedRematch as
      | Record<string, number>
      | undefined;
    if (!activatedRematch) return undefined;
    const { userId } = Object.entries(activatedRematch).reduce(
      (latest, [userId, ts]) =>
        ts > latest.ts ? { userId: Number(userId), ts } : latest,
      { userId: null as number | null, ts: -Infinity }
    );
    return userId === selfUserId
      ? `You rematched with ${otherUserData?.firstName ?? ''}`
      : `${otherUserData?.firstName ?? ''} rematched with you`;
  }, [data?.activatedRematch, otherUserData?.firstName, selfUserId]);

  const isReadReceiptEnabled =
    data &&
    data.activatedReadReceipts &&
    selfUserId in data.activatedReadReceipts &&
    data.activatedReadReceipts[selfUserId] === true;

  const showReadReceiptContainer =
    !!data &&
    canBuyReadReceipt &&
    !data?.shownReadReceiptPrompt?.includes(selfUserId) &&
    !!data?.lastMessageDetails &&
    data.lastMessageDetails.senderId === selfUserId &&
    !isReadReceiptEnabled;

  const showSecondReadReceiptNudge =
    !!data &&
    canBuyReadReceipt &&
    !data?.shownReadReceiptSecondNudge?.includes(selfUserId) &&
    !!data?.lastMessageDetails &&
    data.lastMessageDetails.senderId === selfUserId &&
    Date.now() - data.lastMessageDetails.createdAt > 1000 * 60 * 60 * 1 &&
    !isReadReceiptEnabled &&
    !showReadReceiptContainer &&
    Date.now() - (data?.readReceiptPromptTimestamps?.[selfUserId] ?? 0) >
      1000 * 60 * 60 * 24;

  const markSeenPickupLineNudge = useCallback(async () => {
    const chatRoomQuery = firestore()
      .collection('chatrooms_v2')
      .doc(chatRoomId);
    const roomDataDoc = await chatRoomQuery.get();

    const roomData = roomDataDoc.data();
    if (!roomData) {
      throw new Error(
        'Last read time: failed to query chatroom from Firestore.'
      );
    }

    const seenPickupLineNudge =
      (roomData.seen_pickup_line_nudge as number[]) || [];
    if (!seenPickupLineNudge.includes(selfUserId)) {
      seenPickupLineNudge.push(selfUserId);
    }

    chatRoomQuery.set(
      { seen_pickup_line_nudge: seenPickupLineNudge },
      { merge: true }
    );
  }, [chatRoomId, selfUserId]);
  const seenMutationtimeout = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const navigateToPrevScreen = useCallback(() => {
    if (seenMutationtimeout.current) {
      clearTimeout(seenMutationtimeout.current);
    }
    seenMutationtimeout.current = setTimeout(() => {
      lastReadMutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: false,
      });
    }, 500);
    markSeenPickupLineNudge();
    if (route.params.fromSchmoozedYou) {
      navigation.navigate('Home', { screen: 'SchmoozedYou' });
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [
    chatRoomId,
    lastReadMutate,
    route.params.fromSchmoozedYou,
    navigation,
    markSeenPickupLineNudge,
  ]);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Chatroom Appeared',
      properties: { chatRoomId },
    });
    return () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsScreen,
        eventName: 'Chatroom Disappeared',
        properties: { chatRoomId },
      });
    };
  }, [chatRoomId]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      if (copiedSuggestionIdRef.current.length > 0) {
        genieActionMutate({
          suggestion_id: copiedSuggestionIdRef.current,
          request_id: copiedRequestIdRef.current,
          response_group_id: copiedResponseGroupIdRef.current,
          sent_message_id: undefined,
          sent_word_similarity_score: undefined,
          sent_status: 'NOT_SENT',
          match_chatroom_id: chatRoomId,
          other_user_id: otherUserData?.userId ?? 0,
        });
        copiedSuggestionIdRef.current = '';
        copiedRequestIdRef.current = '';
        copiedResponseGroupIdRef.current = '';
        copiedGroupClassRef.current = '';
        copiedTextRef.current = '';
      }
    });
    return listener;
  }, [chatRoomId, genieActionMutate, navigation, otherUserData?.userId]);

  const logChatroomEvents = useCallback(
    ({
      eventName,
      properties,
    }: {
      eventName: string;
      properties?: Record<string, string>;
    }) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName,
        properties: {
          ...(properties ?? {}),
          chatroomId: chatRoomId,
        },
      });
    },
    [chatRoomId]
  );

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${otherUserData?.userId}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();
      if (!data) return;
      if ('has_enabled_read_receipts' in data) {
        setCanBuyReadReceipt(data['has_enabled_read_receipts']);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [otherUserData?.userId]);

  const type = useMemo(() => data?.type, [data]);
  const isArchived = useMemo(
    () => data?.archived?.includes(selfUserId) ?? false,
    [data, selfUserId]
  );
  const chatroomType = useMemo(
    () =>
      isArchived
        ? 'archived'
        : type === 'MATCH' || type === 'OUTREACH'
        ? 'matchesAndOutreach'
        : 'friends',
    [type, isArchived]
  );

  const roomType = useMemo(
    () => (data?.lastMessageDetails != null ? 'nonEmpty' : 'empty'),
    [data]
  );

  const shownWeMet = useRef(false);

  const listRef = useRef<FlashListRef>(null);
  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
      lastReadMutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: false,
      });
    }, 500);
  }, [chatRoomId, lastReadMutate]);

  const onPressArchive = useCallback(
    (from?: 'Bottom Sheet' | 'Top bar') => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Archive Button',
        properties: { chatRoomId, openedVia: from ? from : 'Bottom Sheet' },
      });
      bottomMenuSheetRef.current?.dismiss();
      deletedBottomMenuSheetRef.current?.dismiss();
      archiveMutate({
        chatRoomId: chatRoomId,
        chatRoomType: chatroomType,
        chatType: isArchived ? 'both' : roomType,
      });
      if (!isArchived)
        Toast.show({
          type: 'successToast',
          text1: 'Chat archived',
          text2: 'You can find it in the Archived chats section',
        });
      else {
        Toast.show({
          type: 'successToast',
          text1: 'Chat restored',
          text2: 'You can find it in the Chats section',
        });
      }
      // if (navigation.canGoBack()) {
      //   navigation.goBack();
      // }
    },
    [
      chatRoomId,
      chatroomType,
      roomType,
      isArchived,
      bottomMenuSheetRef,
      deletedBottomMenuSheetRef,
      archiveMutate,
    ]
  );
  const onPressReport = useCallback(() => {
    bottomMenuSheetRef.current?.dismiss();
    deletedBottomMenuSheetRef.current?.dismiss();
    reportProfileRef.current?.openL1Sheet();
  }, []);
  const onPressUnmatch = useCallback(() => {
    bottomMenuSheetRef.current?.dismiss();
    unmatchSheetRef.current?.present();
  }, []);

  const onUnmatch = useCallback(
    async ({ isDelete }) => {
      let otherUserId = otherUserData?.userId;
      if (!otherUserId) {
        const otherUserData = data?.userList.filter(
          (user) => user.userId !== selfData?.userId
        );
        if (otherUserData && otherUserData?.length > 0) {
          otherUserId = otherUserData[0].userId;
        }
      }
      await unmatchMutate({
        chatroomId: chatRoomId,
        chatroomType: chatroomType,
        userId: otherUserId ?? -1,
        isReport: false,
        roomType: roomType,
        reportedFromFlow: 'chat',
      });

      Toast.show({
        type: 'successToast',
        text1: isDelete
          ? `You deleted ${otherUserData?.firstName ?? ''}`
          : `You unmatched ${otherUserData?.firstName ?? ''}`,
        text2: `You won't see this user again`,
      });
    },
    [
      chatRoomId,
      chatroomType,
      data?.userList,
      otherUserData?.firstName,
      otherUserData?.userId,
      roomType,
      selfData?.userId,
      unmatchMutate,
    ]
  );

  const weMetQuestionSheetRef = useRef<BottomSheetRef>(null);
  const notMetSheetRef = useRef<BottomSheetRef>(null);
  const metFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const pauseAccountSheetRef = useRef<BottomSheetRef>(null);
  const respondedToWeMet = useRef(false);
  const [weMetVariant, setWeMetVariant] = useState<'normal' | 'metFeedback'>(
    'normal'
  );

  const [weMetGuideVisible, setWeMetGuideVisible] = useState(false);
  const [readReceiptGuideVisible, setReadReceiptGuideVisible] = useState(false);

  useEffect(() => {
    if (selfUserData) {
      if (
        selfUserData[0] &&
        (selfUserData[0].weMetState === 'ELIGIBLE' ||
          selfUserData[0].weMetState === 'RESPONDED_NOT_IN_CR_CANCELLED') &&
        !shownWeMet.current
      ) {
        shownWeMet.current = true;
        AnalyticsManager.logEvent({
          eventType: EventEnum.WeMetPrompt,
          eventName: 'appeared',
          properties: {
            chatroomId: chatRoomId,
          },
        });
        weMetQuestionSheetRef.current?.present();
      }
    }
  }, [selfUserData, chatRoomId]);

  const onDismissQuestionSheet = useCallback(() => {
    const responded = respondedToWeMet.current;
    if (!responded) {
      // AnalyticsManager.logEvent({
      //   eventType:
      //     weMetVariant === 'normal'
      //       ? EventEnum.WeMetPrompt
      //       : EventEnum.WeMetLikeToSeeAgain,
      //   eventName: `Dismissed Prompt`,
      //   properties: {
      //     chatroomId: chatRoomId,
      //   },
      // });
    }
    setTimeout(() => {
      if (weMetVariant === 'normal' && !responded) {
        weMetMutate({
          action: 'CANCELLED',
          chatroomId: chatRoomId,
          source: 'IN_CR',
        });
      } else if (!responded) {
        weMetMutate({
          wouldLikeToSeeAgain: 'CANCELLED',
          chatroomId: chatRoomId,
          source: 'IN_CR',
        });
      }
    }, 500);
    respondedToWeMet.current = false;
    setTimeout(() => {
      if (userAppConfig && userAppConfig?.showWeMetTooltip && !responded) {
        setWeMetGuideVisible(true);
        initDataMutate({
          showWeMetTooltip: false,
        });
      }
    }, 500);
  }, [chatRoomId, initDataMutate, userAppConfig, weMetMutate, weMetVariant]);

  const onPressMetFeedback = useCallback(
    (answer: 'YES' | 'NO') => {
      respondedToWeMet.current = true;
      weMetQuestionSheetRef.current?.dismiss();

      const chatroomId = chatRoomId;
      AnalyticsManager.logEvent({
        eventType:
          weMetVariant === 'normal'
            ? EventEnum.WeMetPrompt
            : EventEnum.WeMetLikeToSeeAgain,
        eventName: `${answer} Button`,
        properties: {
          chatroomId: chatroomId,
        },
      });
      const mutateData = {
        chatroomId,

        ...(weMetVariant === 'metFeedback'
          ? { wouldLikeToSeeAgain: answer }
          : { action: answer }),
      };

      const presentSheet = (sheetRef, delay = 1000) => {
        setTimeout(() => {
          sheetRef.current?.present();
        }, delay);
      };

      if (answer === 'NO') {
        if (weMetVariant === 'normal') {
          presentSheet(notMetSheetRef, 2000);
        } else presentSheet(metFeedbackSheetRef, 2000);
        setTimeout(() => {
          weMetMutate({ ...mutateData, source: 'IN_CR' });
        }, 1000);
        return;
      }
      setTimeout(() => {
        weMetMutate({ ...mutateData, source: 'IN_CR' });
      }, 1000);

      if (weMetVariant === 'metFeedback') {
        setTimeout(() => {
          setWeMetVariant('normal');
        }, 1500);
        presentSheet(pauseAccountSheetRef, 2000);
      } else {
        setTimeout(() => {
          setWeMetVariant('metFeedback');
        }, 1500);
        presentSheet(weMetQuestionSheetRef, 2000);
      }
    },
    [chatRoomId, weMetMutate, weMetVariant]
  );

  const onPressWeMet = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'We Met Button',
      properties: {
        chatroomId: chatRoomId,
      },
    });
    initDataMutate({
      showWeMetNewBadge: false,
    });
    bottomMenuSheetRef.current?.dismiss();
    setTimeout(() => {
      weMetQuestionSheetRef.current?.present();
    }, 300);
  }, [chatRoomId, initDataMutate]);

  const onNotMetDismissed = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.WemetIfYouMeet,
    //   eventName: 'Dismissed Prompt',
    //   properties: {
    //     chatroomId: chatRoomId,
    //   },
    // });
  }, []);

  const onDismissNotMet = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WemetIfYouMeet,
      eventName: 'Ok,got it Button',
      properties: {
        chatroomId: chatRoomId,
      },
    });
    setTimeout(() => {
      notMetSheetRef.current?.dismiss();
    }, 200);
  }, [chatRoomId]);

  const onDismissMetFeedback = useCallback(() => {
    metFeedbackSheetRef.current?.dismiss();
  }, []);

  const onDismissPause = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Ok,got it button',
      properties: {
        chatroomId: chatRoomId,
      },
    });
    pauseAccountSheetRef.current?.dismiss();
  }, [chatRoomId]);
  const onPauseDismissed = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Dismissed Prompt',
      properties: {
        chatroomId: chatRoomId,
      },
    });
  }, [chatRoomId]);

  const onPressPreferences = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Preferences Button',
      properties: {
        chatroomId: chatRoomId,
      },
    });
    pauseAccountSheetRef.current?.dismiss();
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
      scrollToPauseAccount: true,
    });
  }, [chatRoomId, navigation]);

  const onReportCatfish = useCallback(async () => {
    await unmatchMutate({
      chatroomId: chatRoomId,
      chatroomType: chatroomType,
      userId: otherUserData?.userId ?? -1,
      isReport: true,
      roomType: roomType,
      reportedFromFlow: 'catfish_alert',
      reportReason: '',
    });
  }, [
    chatRoomId,
    chatroomType,
    otherUserData?.userId,
    roomType,
    unmatchMutate,
  ]);
  const onChatIdeaPress = useCallback(() => {
    setActionType(AIHelperCallbackEnum.PERSONALIZE_TEXT);
    setTimeout(() => {
      setIndex(1);
    }, 1000);
  }, []);
  const { data: fullOtherUserData } = useOtherUserDetailsQuery({
    userId: otherUserData?.userId || 0,
  });
  const getPossessivePronoun = useCallback(() => {
    const gender = (
      fullOtherUserData?.otherUserProfile?.gender || ''
    ).toLowerCase();
    if (gender === 'male') return 'his';
    if (gender === 'female') return 'her';
    return 'their';
  }, [fullOtherUserData?.otherUserProfile?.gender]);

  const [profileReplyInfo, setProfileReplyInfo] = useState<{
    meta: ProfileSectionReplyMeta;
  }>();
  const onPressRemoveProfileReply = useCallback(() => {
    setProfileReplyInfo(undefined);
  }, []);

  const handleReplyPress = useCallback((meta: ProfileSectionReplyMeta) => {
    console.log('=====>>>333', meta);
    setProfileReplyInfo({ meta });
  }, []);

  const navigateToMatchProfileScreen = useCallback(() => {
    bottomMenuSheetRef.current?.dismiss();
    if (otherUserData) {
      if (otherUserData.userId !== 18868 && !(data?.isInputDisabled ?? false))
        navigation.navigate('MatchProfile', {
          chatRoomId,
          userId: otherUserData.userId,
          chatIdeaCallback: onChatIdeaPress,
          otherUserPronoun: getPossessivePronoun(),
          onPressSendReply: handleReplyPress,
        });
    }
  }, [
    otherUserData,
    data?.isInputDisabled,
    navigation,
    chatRoomId,
    onChatIdeaPress,
    getPossessivePronoun,
    handleReplyPress,
  ]);

  const onReportCallback = useCallback(
    async (
      data: ReportFnProps,
      flow: 'profile' | 'message',
      metaData?: BlockUserMeta
    ) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Report Button',
        properties: {
          chatRoomId,
          reason: data.l1Reason,
        },
      });
      const reportedFromFlow = flow === 'message' ? 'chat_message' : 'chat';
      const meta = flow === 'message' ? metaData : undefined;
      await unmatchMutate({
        chatroomId: chatRoomId,
        chatroomType: chatroomType,
        userId: otherUserData?.userId ?? -1,
        isReport: data.isReport ?? true,
        roomType: roomType,
        reportReason: data.l1Reason,
        reportSubReason: data.l2Reason,
        reportReasonMoreText: data.otherReason,
        reportedFromFlow,
        meta,
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        type: 'successToast',
        text1: `You reported ${otherUserData?.firstName ?? ''}`,
        text2: `We will review this profile`,
      });
    },
    [
      chatRoomId,
      chatroomType,
      otherUserData?.firstName,
      otherUserData?.userId,
      roomType,
      unmatchMutate,
    ]
  );

  const onClickIgnore = useCallback(() => {
    ignoreMutate({
      chatroomId: chatRoomId,
    });
  }, [chatRoomId, ignoreMutate]);

  const navigateToCsChatroom = useCallback(() => {
    navigation.navigate('CustomerSupport', { screen: 'CsFaq' });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.Chatroom,
    //   eventName: 'Opened chatroom through safety box',
    // });
  }, [navigation]);
  const scrollToIndexOrOffset = useCallback(
    ({ index, offset }: { index?: number; offset?: number }) => {
      setTimeout(() => {
        if (typeof index === 'number')
          listRef.current?.scrollToIndex({ index, animated: true });
        else if (typeof offset === 'number')
          listRef.current?.scrollToOffset({ offset, animated: true });
      }, 500);
    },
    []
  );
  const onCloseDateSafetyModal = useCallback(() => {
    setIsDateSafetyModalVisible(false);
    initDataMutate({ isDateSafetyModalShown: true });
  }, [initDataMutate]);

  const onPressPickupLineBottomSheetBack = useCallback(() => {
    resetSessionRef.current = false;
    pickupLineBottomSheetRef.current?.dismiss();
    setTimeout(() => {
      coachBottomSheetRef.current?.present();
    }, 800);
    setTimeout(() => {
      resetSessionRef.current = true;
    }, 1300);
  }, []);

  const onPressAskMeAnything = useCallback(() => {
    coachBottomSheetRef.current?.close();
    setTimeout(() => {
      textInputBottomSheetRef.current?.present();
    }, 800);
    AnalyticsManager.logEvent({
      eventType: EventEnum.DatingCoachPopUp,
      eventName: 'Option Selected',
      properties: {
        chatRoomId,
        dating_coach_flow: 'ask_me_anything',
      },
    });
    // aiAssistantResponseBottomSheetRef.current?.present();
  }, [chatRoomId]);

  const resetSessionRef = useRef(true);

  const onPressPickupLineOption = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DatingCoachPopUp,
      eventName: 'Option Selected',
      properties: {
        chatRoomId,
        dating_coach_flow: 'pickup_line',
      },
    });
    resetSessionRef.current = false;
    coachBottomSheetRef.current?.close();
    setTimeout(() => {
      pickupLineBottomSheetRef.current?.present();
    }, 800);
    setTimeout(() => {
      resetSessionRef.current = true;
    }, 1300);
  }, [chatRoomId]);

  const coachButtonVariant =
    remoteConfig().getString('dating_coach_button_variant') || 'A';
  const onPressChatAssistant = useCallback(() => {
    setIndex(1);
    // markSeenPickupLineNudge();
    // coachBottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Dating Coach V3 Button',
      properties: {
        chatroomId: chatRoomId,
        variant: coachButtonVariant,
      },
    });
  }, [chatRoomId, coachButtonVariant]);

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything: boolean
    ) => {
      if (didBuyAnything) {
        setActivateReadReceiptsVisible(true);
      }
    },
    []
  );

  const onTapActivateReadReceipt = useCallback(async () => {
    if (isReadReceiptEnabled) return;
    if (canBuyReadReceipt) {
      bottomMenuSheetRef.current?.dismiss();
      if (readReceiptBalance > 0) {
        setActivateReadReceiptsVisible(true);
      } else {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'READ_RECEIPT',
            isSwipeable: false,
            source: 'Match Chatroom',
            onSuccess: onPaymentSuccess,
          },
        });
      }
    }
  }, [
    canBuyReadReceipt,
    isReadReceiptEnabled,
    navigation,
    onPaymentSuccess,
    readReceiptBalance,
  ]);

  const onPressActivateReadReceipt = useCallback(async () => {
    if (isReadReceiptEnabled) return;
    if (canBuyReadReceipt) {
      bottomMenuSheetRef.current?.dismiss();
      if (readReceiptBalance > 0) {
        logChatroomEvents({
          eventName: 'Activate Read Receipt',
        });
        setShowLoadingModal(true);
        await activateReadReceipts({ chatroomId: chatRoomId });
        setShowLoadingModal(false);
        Toast.show({
          type: 'successToast',
          text1: `Activated read receipts for this chatroom. ${
            readReceiptBalance - 1
          } left`,
        });
      } else {
        logChatroomEvents({
          eventName: 'Get Read Receipts',
        });

        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'READ_RECEIPT',
            isSwipeable: false,
            source: 'Match Chatroom',
            onSuccess: onPaymentSuccess,
          },
        });
      }
    } else {
      bottomMenuSheetRef.current?.dismiss();
      logChatroomEvents({
        eventName: 'Read Receipt Unavailable',
      });
      setShowReadReceiptUnavailableModal(true);
    }
  }, [
    activateReadReceipts,
    canBuyReadReceipt,
    chatRoomId,
    isReadReceiptEnabled,
    logChatroomEvents,
    navigation,
    onPaymentSuccess,
    readReceiptBalance,
  ]);

  const onDismissReadReceiptUnavailableModal = useCallback(() => {
    setShowReadReceiptUnavailableModal(false);
  }, []);

  const hideReadReceiptContainer = useCallback(() => {
    hideReadReceiptContainerMutate({ chatRoomId: chatRoomId });
  }, [chatRoomId, hideReadReceiptContainerMutate]);

  const hideReadReceiptSecondNudge = useCallback(() => {
    hideReadReceiptSecondNudgeMutate({ chatRoomId: chatRoomId });
  }, [chatRoomId, hideReadReceiptSecondNudgeMutate]);

  const onPressReadReceiptCross = useCallback(() => {
    // logChatroomEvents({
    //   eventName: 'Dismiss Read Receipts',
    // });
    hideReadReceiptContainer();
    if (showSecondReadReceiptNudge) {
      hideReadReceiptSecondNudge();
    }
    if (userAppConfig && userAppConfig.showReadReceiptGuide) {
      setReadReceiptGuideVisible(true);
      initDataMutate({
        showReadReceiptGuide: false,
      });
    }
  }, [
    hideReadReceiptContainer,
    hideReadReceiptSecondNudge,
    initDataMutate,
    showSecondReadReceiptNudge,
    userAppConfig,
  ]);

  const { mutateAsync: aiAssistantMutate, isLoading } =
    useAskAssistantMutation();

  const { data: aiAssistantResponse } = useAIChatAssistantMessagesQuery({
    chatroomId: chatRoomId,
    sessionId: aiAssistantSessionId,
  });

  const onSendAssistantMessage = useCallback(
    async (message: string) => {
      aiAssistantMutate({
        chatroomId: chatRoomId,
        content: {
          text: message,
        },
        sessionId: aiAssistantSessionId,
        otherUserId: otherUserData?.userId ?? 0,
        previousMessages: aiAssistantResponse
          ? aiAssistantResponse
              ?.map((a) => {
                return {
                  content: a.content,
                  sender: a.sender,
                };
              })
              .reverse()
          : [],
      });
      textInputBottomSheetRef.current?.dismiss();
      Keyboard.dismiss();
      setTimeout(() => {
        aiAssistantResponseBottomSheetRef.current?.present();
      }, 1000);
    },
    [
      aiAssistantMutate,
      aiAssistantResponse,
      aiAssistantSessionId,
      chatRoomId,
      otherUserData?.userId,
    ]
  );
  const onPressGetReadReceipt = useCallback(() => {
    if (showSecondReadReceiptNudge) {
      logChatroomEvents({
        eventName: 'Get Read Receipts - Second Nudge',
      });
    } else
      logChatroomEvents({
        eventName: 'Get Read Receipts - Floating v2',
      });

    hideReadReceiptContainer();
    onPressActivateReadReceipt();
  }, [
    hideReadReceiptContainer,
    logChatroomEvents,
    onPressActivateReadReceipt,
    showSecondReadReceiptNudge,
  ]);

  const allowed = {
    POKE: 'poke',
    SUPERLIKE: 'superlike',
    COMPLIMENT: 'compliment',
    SHORTCUT: 'shortcut',
  } as const;
  const gratification_type =
    data &&
    'u1MatchActionType' in data &&
    data.u1MatchActionType &&
    data.u1MatchActionType in allowed
      ? allowed[data.u1MatchActionType as keyof typeof allowed]
      : null;

  const openEventRef = useRef(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!openEventRef.current) {
        openEventRef.current = true;
        AnalyticsManager.logEvent({
          eventType: EventEnum.ChatsScreen,
          eventName: 'Chatroom Opened',
          properties: {
            chatRoomId,
            is_poke: gratification_type == 'poke',
            gratification_visible: gratification_type !== null,
            gratification_type,
            is_complimented: gratification_type == 'compliment',
          },
        });
      }
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [chatRoomId, gratification_type]);

  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });

  const readReceiptState = useMemo(() => {
    if (readReceiptBalance > 0 && canBuyReadReceipt && !isReadReceiptEnabled)
      return 'purchased';
    if (isReadReceiptEnabled) return 'activated';
    if (!canBuyReadReceipt) return 'disabled';
    if (!isReadReceiptEnabled && canBuyReadReceipt) return 'enabled';

    return 'disabled';
  }, [canBuyReadReceipt, isReadReceiptEnabled, readReceiptBalance]);

  const [activateReadReceiptsVisible, setActivateReadReceiptsVisible] =
    useState(false);
  const [readReceiptOption, setReadReceiptOption] = useState<
    ReadReceiptOption | undefined
  >(undefined);
  const otherUserGender = fullOtherUserData?.otherUserProfile?.gender ?? '';

  const onPressPopupReadReceipt = useCallback(
    async (from: 'msg' | 'popup') => {
      if (isReadReceiptEnabled) return;
      const isPurchased = readReceiptBalance > 0;
      const eventName =
        from === 'msg' ? 'Read Receipt Nudge' : 'Long Press: Option Select';
      const properties: Record<string, string> =
        from === 'msg'
          ? { isPurchased: String(isPurchased) }
          : {
              option: isPurchased
                ? 'get_read_receipt'
                : 'activate_read_receipt',
            };
      logChatroomEvents({ eventName, properties });
      if (readReceiptBalance > 0) {
        setActivateReadReceiptsVisible(true);
      } else {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'READ_RECEIPT',
            isSwipeable: false,
            source: 'Match Chatroom',
            onSuccess: onPaymentSuccess,
          },
        });
      }
    },
    [
      isReadReceiptEnabled,
      logChatroomEvents,
      navigation,
      onPaymentSuccess,
      readReceiptBalance,
    ]
  );

  const onActiveReadReceipt = useCallback(async () => {
    setActivateReadReceiptsVisible(false);
    if (isReadReceiptEnabled) return;
    if (readReceiptBalance > 0) {
      logChatroomEvents({
        eventName: 'Activate Read Receipt - Pop Up',
        properties: {
          source: 'Chatroom',
        },
      });
      setShowLoadingModal(true);
      await activateReadReceipts({ chatroomId: chatRoomId });
      setShowLoadingModal(false);
      Toast.show({
        type: 'successToast',
        text1: `Activated read receipts for this chatroom. ${
          readReceiptBalance - 1
        } left`,
      });
    } else {
      logChatroomEvents({
        eventName: 'Get Read Receipts',
      });
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'READ_RECEIPT',
          isSwipeable: false,
          source: 'Match Chatroom',
          onSuccess: onPaymentSuccess,
        },
      });
    }
  }, [
    activateReadReceipts,
    chatRoomId,
    isReadReceiptEnabled,
    logChatroomEvents,
    navigation,
    onPaymentSuccess,
    readReceiptBalance,
  ]);

  useEffect(() => {
    if (['activated', 'disabled'].includes(readReceiptState))
      return setReadReceiptOption(undefined);
    const pronounMap: Record<string, string> = {
      'Non-Binary': 'they',
      Female: 'she',
      Male: 'he',
    };
    const belowMsgTitle =
      readReceiptState === 'purchased'
        ? 'Activate read receipt'
        : 'Seen or not?';
    const actionTitle =
      readReceiptState === 'purchased'
        ? 'Activate read receipt'
        : `Did ${pronounMap[otherUserGender] ?? 'he'} read it?`;
    setReadReceiptOption({
      isPurchased: readReceiptState === 'purchased',
      actionTitle,
      belowMsgTitle,
      onPress: onPressPopupReadReceipt,
    });
  }, [onPressPopupReadReceipt, otherUserGender, readReceiptState]);

  const onRestartAIConversation = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DatingCoachPopUp,
      eventName: 'Restart button',
      properties: {
        chatroomId: chatRoomId,
        sessionId: aiAssistantSessionId,
        dating_coach_flow: 'ask_me_anything',
      },
    });
    Alert.alert(
      'Restart the Genie chat?',
      'This AI chat history will be cleared permanently. You won’t be able to see it again.',
      [
        { text: 'Cancel' },
        {
          text: 'Restart',
          onPress: () => {
            setAIAssistantSessionId(
              Crypto?.randomUUID() || Math.random().toString()
            );
            textInputBottomSheetRef.current?.present();
          },
        },
      ]
    );
  }, [aiAssistantSessionId, chatRoomId]);
  useEffect(() => {
    AsyncStorage.getItem(USER_CAME_COUNT).then((count) => {
      if (count) {
        AsyncStorage.setItem(USER_CAME_COUNT, (parseInt(count) + 1).toString());
      } else {
        AsyncStorage.setItem(USER_CAME_COUNT, '1');
      }
    });
  }, []);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      navigation.dispatch(StackActions.pop(2));
      return true;
    });
    return () => listener.remove();
  }, [navigation]);

  const msLeft = useMemo(() => {
    return (
      (data?.expireAfter ??
        (route.params.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) - Date.now()
    );
  }, [data?.expireAfter, route.params.createdOn]);
  const hoursLeft = useMemo(() => {
    return Math.floor(msLeft / constants.MS_IN_HOUR);
  }, [msLeft]);

  const isEmptyChat = useMemo(() => {
    return data?.lastMessageDetails === null && !isDeleted;
  }, [data?.lastMessageDetails, isDeleted]);

  const showTimerHeader = useMemo(() => {
    const isDeleted =
      (data?.isClosed || (data?.invisibleToUserIds?.length ?? 0) > 0) ?? false;
    return msLeft > 0 && data?.lastMessageDetails === null && !isDeleted;
  }, [
    data?.invisibleToUserIds?.length,
    data?.isClosed,
    data?.lastMessageDetails,
    msLeft,
  ]);

  const showGineeAi = useMemo(() => {
    const isDeleted =
      (data?.isClosed || (data?.invisibleToUserIds?.length ?? 0) > 0) ?? false;
    return data?.lastMessageDetails === null && !isDeleted;
  }, [
    data?.invisibleToUserIds?.length,
    data?.isClosed,
    data?.lastMessageDetails,
  ]);

  const _openPickupLineSheet = useCallback(() => {
    Keyboard.dismiss();
    pickupLineBottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventName: 'Ask Genie - Floating action button',
      eventType: EventEnum.Chatroom,
      properties: {
        chatroom_id: chatRoomId,
      },
    });
  }, [chatRoomId]);

  const onNavIconPress = useCallback(() => {
    Keyboard.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'More options button',
    });
    setTimeout(() => {
      isDeleted
        ? deletedBottomMenuSheetRef.current?.present()
        : bottomMenuSheetRef.current?.present();
    }, 300);
  }, [isDeleted]);
  const _onProfilePress = useCallback(() => {
    if (!isDeleted) {
      navigateToMatchProfileScreen();
    }
  }, [isDeleted, navigateToMatchProfileScreen]);
  const onPressDelete = useCallback(() => {
    onUnmatch({ isDelete: true });
  }, [onUnmatch]);
  const onSettingsPress = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DATING_COACH_V2,
      eventName: 'Settings',
    });
    navigation.navigate('GenieSettings', {
      chatRoomId: chatRoomId,
      getMessages: newGenieViewRef.current?.getMessages,
    });
  }, [chatRoomId, navigation]);

  const onCopyMessage = useCallback(
    (
      text: string,
      suggestionId?: string,
      requestId?: string,
      responseGroupId?: string,
      groupClass?: string
    ) => {
      Clipboard.setString(text);
      setIndex(0);
      setPrefilledInput(text);
      copiedTextRef.current = text;
      copiedSuggestionIdRef.current = suggestionId ?? '';
      copiedRequestIdRef.current = requestId ?? '';
      copiedResponseGroupIdRef.current = responseGroupId ?? '';
      copiedGroupClassRef.current = groupClass ?? '';
    },
    []
  );
  const _aiHelperCallback = useCallback(
    (type: AIHelperCallbackEnum, messageId: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_V2,
        eventName: 'Long Press - Option Selected',
        properties: {
          flow: type,
        },
      });
      setActionType(type);
      setMessageId(messageId);
      setTimeout(() => {
        setIndex(1);
      }, 1000);
    },
    []
  );
  const clearAiHelperCallback = useCallback(() => {
    setActionType(undefined);
    setMessageId(undefined);
  }, []);
  const normalizedWordSimilarity = (str1: string, str2: string): number => {
    const normalize = (str: string) =>
      str
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .trim();

    const normalized1 = normalize(str1);
    const normalized2 = normalize(str2);

    if (normalized1 === normalized2) return 1.0;

    const words1 = normalized1.split(/\s+/).filter((word) => word.length > 0);
    const words2 = normalized2.split(/\s+/).filter((word) => word.length > 0);

    if (words1.length === 0 && words2.length === 0) return 1.0;
    if (words1.length === 0 || words2.length === 0) return 0.0;

    // Calculate word-level Jaccard similarity
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...set1].filter((word) => set2.has(word)));
    const union = new Set([...set1, ...set2]);

    return Math.round((intersection.size / union.size) * 100) / 100;
  };
  const onSendMessage = useCallback(
    (messageId?: string, messageText?: string) => {
      console.log('messageId', messageId);
      console.log('messageText', messageText);
      if (messageId && copiedSuggestionIdRef.current.length > 0) {
        console.log('messageId', messageId);
        const wordSimilarityScore = normalizedWordSimilarity(
          messageText ?? '',
          copiedTextRef.current
        );
        console.log('wordSimilarityScore', wordSimilarityScore);
        genieActionMutate({
          suggestion_id: copiedSuggestionIdRef.current,
          request_id: copiedRequestIdRef.current,
          response_group_id: copiedResponseGroupIdRef.current,
          sent_message_id: messageId,
          sent_word_similarity_score: normalizedWordSimilarity(
            messageText ?? '',
            copiedTextRef.current
          ),
          sent_status:
            wordSimilarityScore == 1 ? 'SENT_WITHOUT_EDIT' : 'SENT_WITH_EDIT',
          match_chatroom_id: chatRoomId,
          other_user_id: otherUserData?.userId ?? 0,
        });
        copiedSuggestionIdRef.current = '';
        copiedRequestIdRef.current = '';
        copiedResponseGroupIdRef.current = '';
        copiedGroupClassRef.current = '';
        copiedTextRef.current = '';
      }
    },
    [chatRoomId, genieActionMutate, otherUserData?.userId]
  );

  const onChangeText = useCallback(
    (text: string) => {
      console.log('text', text);
      console.log('copiedTextRef.current', copiedTextRef.current);
      if (text.trim().length === 0 && copiedTextRef.current.length > 0) {
        //COPIED BUT DELETED TEXT FROM INPUT
        genieActionMutate({
          suggestion_id: copiedSuggestionIdRef.current,
          request_id: copiedRequestIdRef.current,
          response_group_id: copiedResponseGroupIdRef.current,
          sent_message_id: undefined,
          sent_word_similarity_score: undefined,
          sent_status: 'CLEARED_TEXT',
          match_chatroom_id: chatRoomId,
          other_user_id: otherUserData?.userId ?? 0,
        });
        copiedTextRef.current = '';
        copiedSuggestionIdRef.current = '';
        copiedRequestIdRef.current = '';
        copiedResponseGroupIdRef.current = '';
        copiedGroupClassRef.current = '';
      }
    },
    [chatRoomId, genieActionMutate, otherUserData?.userId]
  );

  const onReportProfile = useCallback(
    (data, meta) => onReportCallback(data, 'message', meta),
    [onReportCallback]
  );
  const [shownewGeneiView, setShownewGeneiView] = useState(false);
  useEffect(() => {
    if (index === 1) {
      setPrefilledInput('');
    }
  }, [index]);
  const isSchmoozeStoriesChatRoom = useMemo(() => {
    return otherUserData?.userId === 18868;
  }, [otherUserData?.userId]);
  useEffect(() => {
    setTimeout(() => {
      setShownewGeneiView(true);
    }, 2000);
  }, []);
  useEffect(() => {
    genieTranslateY.value = withTiming(shownewGeneiView ? 0 : screenHeight, {
      duration: 400,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownewGeneiView]);
  const showLastMessageReadReceiptNudge =
    !isDeleted &&
    !isSchmoozeStoriesChatRoom &&
    !isReadReceiptEnabled &&
    canBuyReadReceipt &&
    !showReadReceiptContainer &&
    !showSecondReadReceiptNudge;
  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Chatroom screen" shouldCloseKeyboard={false}>
        <ReplyOnSectionContext.Provider value={handleReplyPress}>
          <View style={[styles.wrapper, wrapperStyle]}>
            <View style={[styles.headerWrapper, wrapperTopStyle]}>
              <View style={styles.headerInsideWrapper}>
                <MessagesPageHeader
                  matchtype={data?.u1MatchActionType}
                  avatarUrl={
                    isDeleted
                      ? icon ?? ''
                      : avatarUrl.includes('cloudinary')
                      ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
                          avatarUrl
                        )}`
                      : avatarUrl
                  }
                  name={
                    otherUserData?.userId === 18868 ? 'Schmooze Stories' : name
                  }
                  rightButton={
                    otherUserData?.userId === 18868 ||
                    (data?.isInputDisabled ?? false) ? null : (
                      <View style={styles.moreButton}>
                        <TopNavIconButton
                          size="md"
                          hitSlop={{
                            top: dimensions[2],
                            bottom: dimensions[2],
                            right: dimensions[2],
                            left: dimensions[2],
                          }}
                          icon={
                            index === 0 ? (
                              <MenuHorizontalIcon
                                color={colors.primary.yaleBlue}
                                size={dimensions[5]}
                              />
                            ) : (
                              <SettingsIcon
                                color={colors.primary.yaleBlue}
                                size={dimensions[5]}
                              />
                            )
                          }
                          onPress={
                            index === 0 ? onNavIconPress : onSettingsPress
                          }
                        />
                      </View>
                    )
                  }
                  onBackPress={navigateToPrevScreen}
                  onProfilePress={_onProfilePress}
                />
              </View>
            </View>

            <View style={{ flex: 1 }}>
              {isDeleted ||
              isSchmoozeStoriesChatRoom ||
              chatRoomDetailsLoading ? (
                <KeyboardAdjustableFrame style={styles.keyboardFrame}>
                  <FastImage
                    source={require('@images/common/doodle-black.webp')}
                    style={styles.doodle}
                  />
                  <MessageList
                    ref={listRef}
                    _aiHelperCallback={_aiHelperCallback}
                    avatarUrl={otherUserData?.profilePicUrl ?? ''}
                    chatRoomId={chatRoomId}
                    hoursLeft={hoursLeft}
                    isEmptyChat={isEmptyChat}
                    isReadReceiptEnabled={isReadReceiptEnabled || false}
                    lastMessage={lastMessage}
                    lastReadTime={otherUserData?.lastReadTime ?? 0}
                    openPickupLineSheet={_openPickupLineSheet}
                    otherUserId={otherUserData?.userId}
                    otherUserName={otherUserData?.firstName ?? ''}
                    readReceiptOption={readReceiptOption}
                    rematchInfo={rematchInfo}
                    scrollToIndexOrOffset={scrollToIndexOrOffset}
                    selfId={selfUserId}
                    showAiPickupline={false}
                    showReceiptNudgeOnLastMsg={showLastMessageReadReceiptNudge}
                    showTimerHeader={showTimerHeader}
                    usermatchType={route.params.usermatchType}
                    onReportProfile={onReportProfile}
                  />
                  <Show when={otherUserData?.userId === 18868}>
                    <InstagramFollowContainer />
                  </Show>
                  <Show
                    fallback={
                      <StyledText
                        style={{
                          alignSelf: 'center',
                          backgroundColor: colors.background.arcticBlue,
                          width: '100%',
                          paddingTop: 12,
                          textAlign: 'center',
                        }}
                      >
                        {!isDeleted
                          ? ''
                          : `${otherUserData?.firstName} left the chat`}
                      </StyledText>
                    }
                    when={
                      !isDeleted &&
                      otherUserData?.userId !== 18868 &&
                      !(data?.isInputDisabled ?? false)
                    }
                  >
                    <Show
                      fallback={
                        <SuspiciousActivityPrompt
                          onClickIgnore={onClickIgnore}
                          onClickReport={onReportCatfish}
                        />
                      }
                      when={
                        !(
                          (selfUserData &&
                            (selfUserData[0]?.showSuspiciousActivityPrompt ??
                              false)) ??
                          false
                        )
                      }
                    >
                      <View style={{ marginBottom: 4 }}>
                        <Show
                          when={
                            showReadReceiptContainer ||
                            showSecondReadReceiptNudge
                          }
                        >
                          <ReadReceiptContainer
                            onPressCrossIcon={onPressReadReceiptCross}
                            onPressGetReadReceipt={onPressGetReadReceipt}
                          />
                        </Show>
                        <Show
                          when={
                            !showReadReceiptContainer &&
                            !showSecondReadReceiptNudge
                          }
                        >
                          <SchmoozeSafetyBox
                            navigateToCsChatroom={navigateToCsChatroom}
                          />
                        </Show>
                        <InputBox
                          chatRoomId={chatRoomId}
                          coachButtonVariant={coachButtonVariant}
                          prefilledInput={prefilledInput}
                          profileSectionReply={profileReplyInfo}
                          scrollToBottom={scrollToBottom}
                          selfUserId={selfUserId}
                          onChangeText={onChangeText}
                          onClearProfileSctionReply={onPressRemoveProfileReply}
                          onMessageSend={onPressRemoveProfileReply}
                          onPressChatAssistant={onPressChatAssistant}
                          onSendMessage={onSendMessage}
                        />
                      </View>
                    </Show>
                  </Show>
                </KeyboardAdjustableFrame>
              ) : (
                <TabView
                  navigationState={{ index, routes }}
                  swipeEnabled={Platform.OS !== 'ios'}
                  renderScene={({ route: sceneRoute }) => {
                    switch (sceneRoute.key) {
                      case 'chat':
                        return (
                          <KeyboardAdjustableFrame style={styles.keyboardFrame}>
                            <FastImage
                              source={require('@images/common/doodle-black.webp')}
                              style={styles.doodle}
                            />
                            <MessageList
                              ref={listRef}
                              _aiHelperCallback={_aiHelperCallback}
                              avatarUrl={otherUserData?.profilePicUrl ?? ''}
                              chatRoomId={chatRoomId}
                              hoursLeft={hoursLeft}
                              isEmptyChat={isEmptyChat}
                              lastMessage={lastMessage}
                              lastReadTime={otherUserData?.lastReadTime ?? 0}
                              openPickupLineSheet={_openPickupLineSheet}
                              otherUserId={otherUserData?.userId}
                              otherUserName={otherUserData?.firstName ?? ''}
                              readReceiptOption={readReceiptOption}
                              rematchInfo={rematchInfo}
                              scrollToIndexOrOffset={scrollToIndexOrOffset}
                              selfId={selfUserId}
                              showAiPickupline={false}
                              showTimerHeader={showTimerHeader}
                              usermatchType={route.params.usermatchType}
                              isReadReceiptEnabled={
                                isReadReceiptEnabled ?? false
                              }
                              showReceiptNudgeOnLastMsg={
                                showLastMessageReadReceiptNudge
                              }
                              onReportProfile={onReportProfile}
                            />
                            <Show when={otherUserData?.userId === 18868}>
                              <InstagramFollowContainer />
                            </Show>
                            <Show
                              fallback={
                                <StyledText
                                  style={{
                                    alignSelf: 'center',
                                    backgroundColor:
                                      colors.background.arcticBlue,
                                    width: '100%',
                                    paddingTop: 12,
                                    textAlign: 'center',
                                  }}
                                >
                                  {!isDeleted
                                    ? ''
                                    : `${otherUserData?.firstName} left the chat`}
                                </StyledText>
                              }
                              when={
                                !isDeleted &&
                                otherUserData?.userId !== 18868 &&
                                !(data?.isInputDisabled ?? false)
                              }
                            >
                              <Show
                                fallback={
                                  <SuspiciousActivityPrompt
                                    onClickIgnore={onClickIgnore}
                                    onClickReport={onReportCatfish}
                                  />
                                }
                                when={
                                  !(
                                    (selfUserData &&
                                      (selfUserData[0]
                                        ?.showSuspiciousActivityPrompt ??
                                        false)) ??
                                    false
                                  )
                                }
                              >
                                <View style={{ marginBottom: 4 }}>
                                  <Show
                                    when={
                                      showReadReceiptContainer ||
                                      showSecondReadReceiptNudge
                                    }
                                  >
                                    <ReadReceiptContainer
                                      onPressCrossIcon={onPressReadReceiptCross}
                                      onPressGetReadReceipt={
                                        onPressGetReadReceipt
                                      }
                                    />
                                  </Show>
                                  <Show
                                    when={
                                      !showReadReceiptContainer &&
                                      !showSecondReadReceiptNudge
                                    }
                                  >
                                    <SchmoozeSafetyBox
                                      navigateToCsChatroom={
                                        navigateToCsChatroom
                                      }
                                    />
                                  </Show>
                                  <Show when={showGineeAi}>
                                    <DatingCoachChatNudge
                                      onPressAskMe={() => setIndex(1)}
                                    />
                                  </Show>
                                  <InputBox
                                    chatRoomId={chatRoomId}
                                    coachButtonVariant={coachButtonVariant}
                                    hideAIAssistant={showGineeAi}
                                    prefilledInput={prefilledInput}
                                    profileSectionReply={profileReplyInfo}
                                    scrollToBottom={scrollToBottom}
                                    selfUserId={selfUserId}
                                    onChangeText={onChangeText}
                                    onMessageSend={onPressRemoveProfileReply}
                                    onPressChatAssistant={onPressChatAssistant}
                                    onSendMessage={onSendMessage}
                                    onClearProfileSctionReply={
                                      onPressRemoveProfileReply
                                    }
                                  />
                                </View>
                              </Show>
                            </Show>
                          </KeyboardAdjustableFrame>
                        );
                      case 'askAI':
                        return (
                          <NewGenieView
                            ref={newGenieViewRef}
                            actionType={actionType}
                            chatRoomId={chatRoomId}
                            clearAiHelperCallback={clearAiHelperCallback}
                            lastMessage={lastMessage}
                            messageId={messageId}
                            otherUserData={otherUserData}
                            selectedTab={index}
                            selfId={selfUserId}
                            avatarUrl={
                              isDeleted
                                ? icon ?? ''
                                : avatarUrl.includes('cloudinary')
                                ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
                                    avatarUrl
                                  )}`
                                : avatarUrl
                            }
                            onCopyMessage={onCopyMessage}
                          />
                        );
                      default:
                        return null;
                    }
                  }}
                  renderTabBar={(props) => (
                    <PagerViewHeader
                      selectedTab={props.navigationState.index}
                      onTabPress={setIndex}
                    />
                  )}
                  onIndexChange={setIndex}
                />
              )}
              <Animated.View
                style={[
                  {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                  },
                  genieAnimatedStyle,
                ]}
              >
                <GeneiV2
                  ref={newGenieViewRef}
                  actionType={actionType}
                  chatRoomId={chatRoomId}
                  clearAiHelperCallback={clearAiHelperCallback}
                  lastMessage={lastMessage}
                  messageId={messageId}
                  otherUserData={otherUserData}
                  selectedTab={index}
                  selfId={selfUserId}
                  avatarUrl={
                    isDeleted
                      ? icon ?? ''
                      : avatarUrl.includes('cloudinary')
                      ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
                          avatarUrl
                        )}`
                      : avatarUrl
                  }
                  onClose={() => setShownewGeneiView(false)}
                  onCopyMessage={onCopyMessage}
                />
              </Animated.View>
            </View>
          </View>
        </ReplyOnSectionContext.Provider>
        <BottomModal ref={bottomMenuSheetRef}>
          <BottomMenuSheetContent
            isArchived={data?.archived?.includes(selfUserId) ?? false}
            readReceiptState={readReceiptState}
            showWeMetNewBadge={userAppConfig?.showWeMetNewBadge ?? false}
            showWeMet={
              selfUserData && selfUserData.length > 0
                ? !!selfUserData[0]?.weMetState &&
                  ![
                    'NOT_ELIGIBLE',
                    'RESPONDED_IN_CR_YES',
                    'RESPONDED_NOT_IN_CR_YES',
                  ].includes(selfUserData[0]?.weMetState)
                : false
            }
            onPressActivateReadReceipt={onTapActivateReadReceipt}
            onPressArchive={onPressArchive}
            onPressReport={onPressReport}
            onPressUnmatch={onPressUnmatch}
            onPressViewProfile={navigateToMatchProfileScreen}
            onPressWeMet={onPressWeMet}
          />
        </BottomModal>
        <BottomModal ref={deletedBottomMenuSheetRef}>
          <DeletedBottomMenuSheetContent
            isArchived={data?.archived?.includes(selfUserId) ?? false}
            onPressArchive={onPressArchive}
            onPressDelete={onPressDelete}
            onPressReport={onPressReport}
          />
        </BottomModal>
        <BottomSheet ref={unmatchSheetRef}>
          <UnmatchBottomSheetContent
            onUnmatch={() => {
              onUnmatch({ isDelete: false });
            }}
          />
        </BottomSheet>
        <ReportProfileSheets
          ref={reportProfileRef}
          flow="chat"
          reportProfile={(data) => onReportCallback(data, 'profile')}
        />
      </ScreenFrame>
      <Modal
        transparent
        animationType="fade"
        visible={isDateSafetyModalVisible}
      >
        <DateSafetyModal onClose={onCloseDateSafetyModal} />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showReadReceiptUnavailableModal}
      >
        <UnavailableReadReceiptInfo
          totalReadReceipts={readReceiptBalance}
          onDismiss={onDismissReadReceiptUnavailableModal}
        />
      </Modal>
      <BottomSheet
        ref={weMetQuestionSheetRef}
        name="weMet"
        onDismiss={onDismissQuestionSheet}
      >
        <WeMetQuestionSheet
          name={name}
          profilePic={avatarUrl}
          variant={weMetVariant}
          onPressFeedback={onPressMetFeedback}
        />
      </BottomSheet>
      <BottomSheet
        ref={notMetSheetRef}
        name="notMet"
        onDismiss={onNotMetDismissed}
      >
        <NotMetSheet profilePic={avatarUrl} onDismiss={onDismissNotMet} />
      </BottomSheet>
      <BottomSheet ref={metFeedbackSheetRef} name="metFeedback">
        <MetFeedbackSheet onDismiss={onDismissMetFeedback} />
      </BottomSheet>
      <BottomSheet
        ref={pauseAccountSheetRef}
        name="pauseAccount"
        onDismiss={onPauseDismissed}
      >
        <PauseAccountSheet
          onPressDismiss={onDismissPause}
          onPressPreferences={onPressPreferences}
        />
      </BottomSheet>
      <Modal transparent animationType="fade" visible={weMetGuideVisible}>
        <WeMetGuide
          onDismiss={() => setWeMetGuideVisible(false)}
          onPressButton={() => {
            bottomMenuSheetRef.current?.present();
            setWeMetGuideVisible(false);
          }}
        />
      </Modal>
      <Modal transparent animationType="fade" visible={readReceiptGuideVisible}>
        <ReadReceiptGuide
          onDismiss={() => setReadReceiptGuideVisible(false)}
          onPressButton={() => {
            bottomMenuSheetRef.current?.present();
            setReadReceiptGuideVisible(false);
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={activateReadReceiptsVisible}
      >
        <ActivateReadReceiptsModal
          balance={readReceiptBalance}
          onClose={() => setActivateReadReceiptsVisible(false)}
          onPressActivateForThisChat={onActiveReadReceipt}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showLoadingModal}
      >
        <LoadingModal />
      </Modal>
      <CoachBottomSheet
        ref={coachBottomSheetRef}
        onPressAskMeAnything={onPressAskMeAnything}
        onPressPickupLineOption={onPressPickupLineOption}
        onDismiss={() => {
          if (resetSessionRef.current)
            setSessionId(Crypto?.randomUUID() || Math.random().toString());
        }}
      />
      <PickupLineBottomSheetWrapper
        ref={pickupLineBottomSheetRef}
        chatroomId={chatRoomId}
        otherUserId={otherChatroomUser ? otherChatroomUser[0].userId : 0}
        sessionId={sessionId}
        dismissBottomSheet={() => {
          pickupLineBottomSheetRef.current?.dismiss();
          coachBottomSheetRef.current?.dismiss();
        }}
        onPressPickupLineBottomSheetBack={onPressPickupLineBottomSheetBack}
        onDismiss={() => {
          if (resetSessionRef.current)
            setSessionId(Crypto?.randomUUID() || Math.random().toString());
        }}
      />
      <BottomSheet ref={textInputBottomSheetRef}>
        <TextInputBottomSheet
          onSendMessage={onSendAssistantMessage}
          onPressBack={() => {
            Keyboard.dismiss();
            setTimeout(() => {
              setTimeout(() => {
                coachBottomSheetRef.current?.present();
              }, 600);
              textInputBottomSheetRef.current?.dismiss();
            }, 500);
          }}
        />
      </BottomSheet>
      <AIAssistantResponseBottomSheet
        ref={aiAssistantResponseBottomSheetRef}
        chatroomId={chatRoomId}
        isLoading={isLoading}
        profilePicUrl={selfData?.userMedia[0]?.photoUrl ?? ''}
        responses={aiAssistantResponse ?? []}
        sessionId={aiAssistantSessionId}
        onRestartAIConversation={onRestartAIConversation}
        onDismiss={() => {
          aiAssistantResponseBottomSheetRef.current?.dismiss();
        }}
        onPressAskMore={() => {
          textInputBottomSheetRef.current?.present();
          AnalyticsManager.logEvent({
            eventType: EventEnum.DatingCoachPopUp,
            eventName: 'Ask more',
            properties: {
              flow: 'ask_me_anything',
              sessionId: aiAssistantSessionId,
              chatroomId: chatRoomId,
            },
          });
        }}
      />
      <BottomSheet ref={couponDetailsRef} snapPoints={['90%']}>
        <CouponDetails />
      </BottomSheet>
      <BottomSheet
        ref={tapToRevealSheetRef}
        name="tapToReveal"
        onDismiss={onDismissTapToRevealSheet}
      >
        <TapToRevealSheet
          onDismiss={() => {}}
          onHowToRedeemPress={onHowToRedeemPress}
          onPressCopyCouponCode={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.SwiggyCoupon,
              eventName: 'Copy coupon code',
            });
          }}
          onPressRedeemCoupon={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.SwiggyCoupon,
              eventName: 'Redeem coupon',
            });
          }}
        />
      </BottomSheet>
      {!!chatRoomId && !isSchmoozeStoriesChatRoom && (
        <LongPressCopilotView chatRoomId={chatRoomId} />
      )}
    </BottomSheetProvider>
  );
};

export default NonCSChatMessagesListScreen;

const PagerViewHeader = React.memo(
  ({
    selectedTab,
    onTabPress,
  }: {
    selectedTab: number;
    onTabPress: (index: number) => void;
  }) => {
    return (
      <View
        style={{
          width: '100%',
          borderBottomWidth: 2,
          borderBottomColor: colors.divider.dividerBlueDiv,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-evenly',
        }}
      >
        <TouchableOpacity
          style={{
            paddingHorizontal: dimensions[3],
            paddingBottom: dimensions[3],
            borderBottomWidth: selectedTab === 0 ? 2 : 0,
            borderBottomColor: colors.primary.yaleBlue,
            marginBottom: -2,
          }}
          onPress={() => onTabPress(0)}
        >
          <StyledText
            style={{
              color:
                selectedTab === 0
                  ? colors.primary.yaleBlue
                  : colors.typography.onyx,
            }}
          >
            Chat
          </StyledText>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            paddingHorizontal: dimensions[3],
            paddingBottom: dimensions[3],
            borderBottomWidth: selectedTab === 1 ? 2 : 0,
            borderBottomColor: colors.primary.yaleBlue,
            marginBottom: -2,
          }}
          onPress={() => onTabPress(1)}
        >
          <StyledText
            style={{
              color:
                selectedTab === 1
                  ? colors.primary.yaleBlue
                  : colors.typography.onyx,
            }}
          >
            Dating coach
          </StyledText>
        </TouchableOpacity>
      </View>
    );
  }
);

const LongPressCopilotView = React.memo(
  ({ chatRoomId }: { chatRoomId: string }) => {
    const { data: chatMessages } = useChatMessagesQuery({
      chatRoomId,
    });
    const messages = useMemo(
      () => chatMessages?.pages?.flat() ?? [],
      [chatMessages]
    );
    const ref = useRef(null);
    useEffect(() => {
      if (messages.length >= 10) {
        setTimeout(async () => {
          const showCopilotView = await AsyncStorage.getItem(
            SHOW_COPILOT_VIEW_KEY
          );
          if (!showCopilotView) {
            ref.current?.present();
          }
        }, 1000);
      }
    }, [messages]);
    return (
      <CenterModal
        ref={ref}
        dismissible
        onDismiss={() => {
          AsyncStorage.setItem(SHOW_COPILOT_VIEW_KEY, 'true');
        }}
      >
        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <AnimatedLottieView
            autoPlay
            loop
            cacheComposition={false}
            source={{ uri: LONG_PRESS_LOTTIE_URI }}
            style={{ width: Dimensions.get('window').width * 0.7, height: 369 }}
          />
          <TouchableOpacity
            style={{
              alignItems: 'center',
              borderColor: colors.primary.yaleBlue,
              borderRadius: borderRadii['full'],
              borderWidth: borderWidths['medium'],
              height: 36,
              justifyContent: 'center',
              alignSelf: 'center',
              paddingHorizontal: dimensions[3],
              marginTop: dimensions[4],
            }}
            onPress={() => {
              AsyncStorage.setItem(SHOW_COPILOT_VIEW_KEY, 'true');
              ref.current?.dismiss();
            }}
          >
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b1-m"
            >
              Ok, got it
            </StyledText>
          </TouchableOpacity>
        </View>
      </CenterModal>
    );
  }
);
