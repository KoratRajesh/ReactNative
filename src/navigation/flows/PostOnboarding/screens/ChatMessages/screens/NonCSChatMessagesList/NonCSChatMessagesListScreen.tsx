import { Keyboard, Modal, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  LoadingModal,
  MenuHorizontalIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  DeletedBottomMenuSheetContent,
  DateSafetyModal,
  InputBox,
  InstagramFollowContainer,
  MessageList,
  ReportOptionsSheetContent,
  SchmoozeSafetyBox,
  UnmatchBottomSheetContent,
  ReadReceiptContainer,
  UnavailableReadReceiptInfo,
  WeMetGuide,
  ReadReceiptGuide,
} from './components';
import { KeyboardAdjustableFrame, MessagesPageHeader } from '../../components';

import { useBothUserDetails } from './hooks';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { InputboxRef, Props } from './types';
import { ChatRoomUser, UserProfile, Message as ChatMessage } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useArchiveChatRoomMutation,
  useBlockUserMutation,
  useChatRoomDetailsQuery,
  useIgnoreCatfishMutation,
  useUpdateLastReadTimeMutation,
  // useFetchInitData,
  useInitDataMutation,
  useActivateChatroomReadReceiptMutation,
  useWeMetMutation,
  useFetchInitData,
  useFetchAvailableItems,
  useHideReadReceiptContainerMutation,
} from '@hooks';
import { BottomMenuSheetContent, OtherOptionsSheet } from './components';
import { useRef, useEffect, useState, useMemo } from 'react';
import Toast from 'react-native-toast-message';
import SuspiciousActivityPrompt from './components/SuspiciousActivityPrompt/SuspiciousActivityPrompt';
import { StackActions } from '@react-navigation/native';
import {
  MetFeedbackSheet,
  NotMetSheet,
  PauseAccountSheet,
  WeMetQuestionSheet,
} from '@navigation/flows/Common';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { FlatList } from 'react-native-gesture-handler';

const MIN_BOTTOM_PADDING = dimensions[5];

// TODO: Handle case of archived/deleted chatrooms.
const NonCSChatMessagesListScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const { data: purchasedItems } = useFetchAvailableItems();

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();

  const chatRoomId = route.params.chatRoomId;
  const lastMessage = route.params.lastMessage;
  const [paymentLabel, setPaymentLabel] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const bottomMenuSheetRef = useRef<BottomModalRef>(null);
  const deletedBottomMenuSheetRef = useRef<BottomModalRef>(null);
  const unmatchSheetRef = useRef<BottomSheetRef>(null);
  const reportOptionsRef = useRef<BottomSheetRef>(null);
  const otherReportOptionsRef = useRef<BottomSheetRef>(null);
  const [showReadReceiptUnavailableModal, setShowReadReceiptUnavailableModal] =
    useState(false);
  const { mutateAsync: unmatchMutate } = useBlockUserMutation();

  const { mutateAsync: activateReadReceipts } =
    useActivateChatroomReadReceiptMutation({});

  const { mutate: archiveMutate } = useArchiveChatRoomMutation();

  // const { data: userAppConfig } = useFetchInitData({
  //   select: (data) => data.userAppConfig,
  // });

  const { mutate: initDataMutate } = useInitDataMutation();

  const { mutate: ignoreMutate } = useIgnoreCatfishMutation();

  const { mutate: weMetMutate } = useWeMetMutation();
  const { mutate: hideReadReceiptContainerMutate } =
    useHideReadReceiptContainerMutation();

  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { data } = useChatRoomDetailsQuery({ roomId: chatRoomId });

  const [isDateSafetyModalVisible, setIsDateSafetyModalVisible] =
    useState(false);

  const { selfData, userList } = useBothUserDetails(chatRoomId);
  const otherChatroomUser = userList?.filter(
    (user) => user.userId !== selfData?.userId
  ) as ChatRoomUser[];
  const otherUserData =
    otherChatroomUser && otherChatroomUser.length > 0
      ? otherChatroomUser[0]
      : null;
  const selfUserData = userList?.filter(
    (user) => user.userId === selfData?.userId
  ) as ChatRoomUser[];

  const selfUserId = selfData?.userId ?? -1;
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';
  const [canBuyReadReceipt, setCanBuyReadReceipt] = useState(false);
  const queryClient = useQueryClient();

  const queryData = queryClient.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  );

  const gender = queryData?.gender;

  const isReadReceiptEnabled =
    data &&
    data.activatedReadReceipts &&
    selfUserId in data.activatedReadReceipts &&
    data.activatedReadReceipts[selfUserId] === true;

  const isSupportedGenderForReadReceipt =
    gender === 'Male' || gender == 'Non-Binary';
  const showReadReceiptContainer =
    !!data &&
    canBuyReadReceipt &&
    !data?.shownReadReceiptPrompt?.includes(selfUserId) &&
    isSupportedGenderForReadReceipt &&
    !!data?.lastMessageDetails &&
    !isReadReceiptEnabled;

  const navigateToPrevScreen = () => {
    lastReadMutate({
      chatRoomId: chatRoomId,
      isCustomerSupport: false,
    });
    if (route.params.fromSchmoozedYou) {
      navigation.dispatch(StackActions.pop(2));
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  };

  const logChatroomEvents = ({ eventName }) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName,
      properties: {
        chatroomId: chatRoomId,
      },
    });
  };

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${otherUserData?.userId}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();
      if (!data) return;
      console.log(data);
      if ('has_enabled_read_receipts' in data) {
        setCanBuyReadReceipt(data['has_enabled_read_receipts']);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [otherUserData?.userId]);
  const checkRef = useRef(true);
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      // Prevent default behavior of leaving the screen
      // console.log('before remove', e);
      if (
        e.data.action.type === 'GO_BACK' &&
        route.params.fromSchmoozedYou &&
        checkRef.current
      ) {
        checkRef.current = false;
        if (Platform.OS === 'android') e.preventDefault();
        navigation.dispatch(StackActions.pop(2));
      } else if (
        e.data.action.type === 'POP' &&
        route.params.fromSchmoozedYou &&
        checkRef.current
      ) {
        checkRef.current = false;
        e.preventDefault();
        navigation.dispatch(StackActions.pop(2));
      }

      // Prompt the user before leaving the screen
    });
    return listener;
  }, [navigation, route.params.fromSchmoozedYou]);

  const type = data?.type;
  const isArchived = data?.archived?.includes(selfUserId) ?? false;
  const chatroomType = isArchived
    ? 'archived'
    : type === 'MATCH' || type === 'OUTREACH'
    ? 'matchesAndOutreach'
    : 'friends';

  const isDeleted =
    (data?.invisibleToUserIds?.length ?? 0) > 0 || data?.isClosed;

  const roomType = data?.lastMessageDetails != null ? 'nonEmpty' : 'empty';

  const shownWeMet = useRef(false);

  const listRef = useRef<FlatList<ChatMessage> | null>(null);

  const scrollToBottom = () => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const onPressArchive = (from: 'Bottom Sheet' | 'Top bar') => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Archive Button',
      properties: { chatRoomId, openedVia: from },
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
  };
  const onPressReport = () => {
    bottomMenuSheetRef.current?.dismiss();
    reportOptionsRef.current?.present();
  };
  const onPressUnmatch = () => {
    bottomMenuSheetRef.current?.dismiss();
    unmatchSheetRef.current?.present();
  };

  const onUnmatch = async ({ isDelete }) => {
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

    bottomMenuSheetRef.current?.dismiss();
    unmatchSheetRef.current?.dismiss();
    deletedBottomMenuSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: isDelete
        ? `You deleted ${otherUserData?.firstName ?? ''}`
        : `You unmatched ${otherUserData?.firstName ?? ''}`,
      text2: `You won't see this user again`,
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const weMetQuestionSheetRef = useRef<BottomSheetRef>(null);
  const notMetSheetRef = useRef<BottomSheetRef>(null);
  const metFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const pauseAccountSheetRef = useRef<BottomSheetRef>(null);
  const inputRef = useRef<InputboxRef>(null);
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

  const onDismissQuestionSheet = () => {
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
  };

  const onPressMetFeedback = (answer: 'YES' | 'NO') => {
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
  };

  const onPressWeMet = () => {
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
  };

  const onNotMetDismissed = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.WemetIfYouMeet,
    //   eventName: 'Dismissed Prompt',
    //   properties: {
    //     chatroomId: chatRoomId,
    //   },
    // });
  };

  const onDismissNotMet = () => {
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
  };

  const onDismissMetFeedback = () => {
    metFeedbackSheetRef.current?.dismiss();
  };

  const onDismissPause = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Ok,got it button',
      properties: {
        chatroomId: chatRoomId,
      },
    });
    pauseAccountSheetRef.current?.dismiss();
  };
  const onPauseDismissed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Dismissed Prompt',
      properties: {
        chatroomId: chatRoomId,
      },
    });
  };

  const onPressPreferences = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.WeMetPauseAccount,
      eventName: 'Preferences Button',
      properties: {
        chatroomId: chatRoomId,
      },
    });
    pauseAccountSheetRef.current?.dismiss();
    navigation.navigate('Settings', { scrollToPauseAccount: true });
  };

  const onReportCatfish = async () => {
    await unmatchMutate({
      chatroomId: chatRoomId,
      chatroomType: chatroomType,
      userId: otherUserData?.userId ?? -1,
      isReport: true,
      roomType: roomType,
      reportedFromFlow: 'catfish_alert',
      reportReason: '',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToMatchProfileScreen = () => {
    bottomMenuSheetRef.current?.dismiss();
    if (otherUserData) {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.Chatroom,
      //   eventName: 'Profile Opened',
      //   properties: { otherUserId: otherUserData.userId, openedVia: from },
      // });
      navigation.navigate('MatchProfile', {
        chatRoomId,
        userId: otherUserData.userId,
      });
    }
  };

  const onReportCallback = async (reason) => {
    if (reason == 'other') {
      otherReportOptionsRef.current?.present();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Report Button',
        properties: {
          chatRoomId,
          reason,
        },
      });
      await unmatchMutate({
        chatroomId: chatRoomId,
        chatroomType: chatroomType,
        userId: otherUserData?.userId ?? -1,
        isReport: true,
        roomType: roomType,
        reportReason: reason,
        reportedFromFlow: 'chat',
      });

      bottomMenuSheetRef.current?.dismiss();
      reportOptionsRef.current?.dismiss();
      Toast.show({
        type: 'successToast',
        text1: `You reported ${otherUserData?.firstName ?? ''}`,
        text2: `We will review this profile`,
      });
      setTimeout(() => {
        if (navigation.canGoBack()) {
          navigation.goBack();
        }
      }, 1000);
    }
  };

  const onClickIgnore = () => {
    ignoreMutate({
      chatroomId: chatRoomId,
    });
  };

  const focusInput = () => {
    console.log('focusInputttt');
    inputRef.current?.focusChatbox();
  };

  const navigateToCsChatroom = () => {
    navigation.navigate('CSChatMessagesList');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.Chatroom,
    //   eventName: 'Opened chatroom through safety box',
    // });
  };

  const onCloseDateSafetyModal = () => {
    setIsDateSafetyModalVisible(false);
    initDataMutate({ isDateSafetyModalShown: true });
  };

  const onPaymentSuccess = async (type, label) => {
    // await activateReadReceipts({ chatroomId: chatRoomId });
    setPaymentLabel(label);
    setShowPaymentModal(true);
    // console.log(type);
    // Toast.show({
    //   type: 'successToast',
    //   text1: `Activated read receipts for this chatroom. ${
    //     purchasedItems?.itemsAvailable.readReceipt - 1
    //   } left`,
    // });
  };

  const onPressActivateReadReceipt = async () => {
    setShowPaymentModal(false);
    if (isReadReceiptEnabled) return;
    if (canBuyReadReceipt) {
      bottomMenuSheetRef.current?.dismiss();
      if ((purchasedItems?.itemsAvailable.readReceipt ?? 0) > 0) {
        logChatroomEvents({
          eventName: 'Activate Read Receipt',
        });
        setShowLoadingModal(true);
        await activateReadReceipts({ chatroomId: chatRoomId });
        setShowLoadingModal(false);
        Toast.show({
          type: 'successToast',
          text1: `Activated read receipts for this chatroom. ${
            (purchasedItems?.itemsAvailable.readReceipt ?? 0) - 1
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
  };

  const onDismissReadReceiptUnavailableModal = () => {
    setShowReadReceiptUnavailableModal(false);
  };

  const hideReadReceiptContainer = () => {
    hideReadReceiptContainerMutate({ chatRoomId: chatRoomId });
  };

  const onPressReadReceiptCross = () => {
    // logChatroomEvents({
    //   eventName: 'Dismiss Read Receipts',
    // });
    hideReadReceiptContainer();
    if (userAppConfig && userAppConfig.showReadReceiptGuide) {
      setReadReceiptGuideVisible(true);
      initDataMutate({
        showReadReceiptGuide: false,
      });
    }
  };

  const onPressGetReadReceipt = () => {
    logChatroomEvents({
      eventName: 'Get Read Receipts - Floating',
    });

    hideReadReceiptContainer();
    onPressActivateReadReceipt();
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Chatroom Opened',
      properties: {
        chatRoomId,
      },
    });
  }, [chatRoomId]);

  const readReceiptState = useMemo(() => {
    if (
      (purchasedItems?.itemsAvailable.readReceipt ?? 0) > 0 &&
      canBuyReadReceipt &&
      !isReadReceiptEnabled
    )
      return 'purchased';
    if (isReadReceiptEnabled) return 'activated';
    if (!canBuyReadReceipt) return 'disabled';
    if (!isReadReceiptEnabled && canBuyReadReceipt) return 'enabled';

    return 'disabled';
  }, [
    canBuyReadReceipt,
    isReadReceiptEnabled,
    purchasedItems?.itemsAvailable.readReceipt,
  ]);

  // useEffect(() => {
  //   if (
  //     userAppConfig &&
  //     !userAppConfig?.isDateSafetyModalShown &&
  //     otherUserData?.userId &&
  //     otherUserData?.userId !== 18868
  //   ) {
  //     setTimeout(() => {
  //       setIsDateSafetyModalVisible(true);
  //     }, 50);
  //   }
  // }, [
  //   otherUserData?.userId,
  //   userAppConfig,
  //   userAppConfig?.isDateSafetyModalShown,
  // ]);

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Chatroom screen" shouldCloseKeyboard={false}>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerWrapper}>
            <MessagesPageHeader
              name={otherUserData?.userId === 18868 ? 'Schmooze Stories' : name}
              avatarUrl={
                isDeleted
                  ? 'https://vormir.schmooze.tech/app-assets/other/new-contact-icon.webp'
                  : avatarUrl
              }
              rightButton={
                otherUserData?.userId === 18868 ? null : (
                  <TopNavIconButton
                    size="md"
                    icon={
                      <MenuHorizontalIcon
                        color={colors.primary.yaleBlue}
                        size={dimensions[4]}
                      />
                    }
                    onPress={() => {
                      Keyboard.dismiss();
                      setTimeout(() => {
                        isDeleted
                          ? deletedBottomMenuSheetRef.current?.present()
                          : bottomMenuSheetRef.current?.present();
                      }, 300);
                    }}
                  />
                )
              }
              onBackPress={navigateToPrevScreen}
              onProfilePress={() => {
                if (!isDeleted) {
                  navigateToMatchProfileScreen();
                }
              }}
            />
          </View>
          <KeyboardAdjustableFrame style={styles.keyboardFrame}>
            <FastImage
              source={require('@images/common/doodle-black.webp')}
              style={{
                position: 'absolute',
                bottom: 10,
                left: 0,
                right: 0,
                width: '100%',
                top: 0,
                opacity: 0.06,
              }}
            />
            <MessageList
              ref={listRef}
              avatarUrl={otherUserData?.profilePicUrl ?? ''}
              chatRoomId={chatRoomId}
              focusInput={focusInput}
              isReadReceiptEnabled={isReadReceiptEnabled ?? false}
              lastMessage={lastMessage}
              lastReadTime={otherUserData?.lastReadTime ?? 0}
              otherUserName={otherUserData?.firstName ?? ''}
              scrollToBottom={scrollToBottom}
              selfId={selfUserId}
            />
            <Show when={otherUserData?.userId === 18868}>
              <InstagramFollowContainer />
            </Show>
            <Show
              when={!isDeleted && otherUserData?.userId !== 18868}
              fallback={
                <StyledText
                  style={{
                    alignSelf: 'center',
                  }}
                >
                  {!isDeleted
                    ? ''
                    : `${otherUserData?.firstName} left the chat`}
                </StyledText>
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
                <View
                  style={{
                    backgroundColor: colors.background.arcticBlue,
                    marginBottom: 4,
                  }}
                >
                  <Show when={showReadReceiptContainer}>
                    <ReadReceiptContainer
                      onPressCrossIcon={onPressReadReceiptCross}
                      onPressGetReadReceipt={onPressGetReadReceipt}
                    />
                  </Show>
                  <Show when={!showReadReceiptContainer}>
                    <SchmoozeSafetyBox
                      navigateToCsChatroom={navigateToCsChatroom}
                    />
                  </Show>
                  <InputBox
                    ref={inputRef}
                    chatRoomId={chatRoomId}
                    scrollToBottom={scrollToBottom}
                    selfUserId={selfUserId}
                  />
                </View>
              </Show>
            </Show>
          </KeyboardAdjustableFrame>
        </View>
        <BottomModal ref={bottomMenuSheetRef}>
          <BottomMenuSheetContent
            isArchived={data?.archived?.includes(selfUserId) ?? false}
            readReceiptState={readReceiptState}
            showWeMetNewBadge={userAppConfig?.showWeMetNewBadge ?? false}
            showWeMet={
              selfUserData
                ? !!selfUserData[0].weMetState &&
                  ![
                    'NOT_ELIGIBLE',
                    'RESPONDED_IN_CR_YES',
                    'RESPONDED_NOT_IN_CR_YES',
                  ].includes(selfUserData[0].weMetState)
                : false
            }
            onPressActivateReadReceipt={onPressActivateReadReceipt}
            onPressArchive={() => onPressArchive('Bottom Sheet')}
            onPressReport={onPressReport}
            onPressUnmatch={onPressUnmatch}
            onPressViewProfile={() => navigateToMatchProfileScreen()}
            onPressWeMet={onPressWeMet}
          />
        </BottomModal>
        <BottomModal ref={deletedBottomMenuSheetRef}>
          <DeletedBottomMenuSheetContent
            isArchived={data?.archived?.includes(selfUserId) ?? false}
            onPressArchive={() => {
              onPressArchive('Bottom Sheet');
            }}
            onPressDelete={() => {
              onUnmatch({ isDelete: true });
            }}
          />
        </BottomModal>
        <BottomSheet ref={unmatchSheetRef}>
          <UnmatchBottomSheetContent
            onUnmatch={() => {
              onUnmatch({ isDelete: false });
            }}
          />
        </BottomSheet>
        <BottomSheet ref={otherReportOptionsRef}>
          <OtherOptionsSheet
            onPressBack={() => otherReportOptionsRef.current?.dismiss()}
            onPressSubmit={onReportCallback}
          />
        </BottomSheet>
        <BottomSheet ref={reportOptionsRef}>
          <ReportOptionsSheetContent
            reportedFromFlow="chat"
            onReport={onReportCallback}
          />
        </BottomSheet>
      </ScreenFrame>
      <Modal
        transparent
        animationType="fade"
        visible={isDateSafetyModalVisible}
      >
        <DateSafetyModal onClose={onCloseDateSafetyModal} />
      </Modal>
      <Modal
        transparent
        animationType="fade"
        visible={showReadReceiptUnavailableModal}
      >
        <UnavailableReadReceiptInfo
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
      <Modal transparent animationType="fade" visible={showPaymentModal}>
        <PaymentInvoiceModal
          buttonText="Activate read receipt"
          title={paymentLabel}
          type={'READ_RECEIPT'}
          onButtonPress={() => {
            onPressActivateReadReceipt();
            logChatroomEvents({
              eventName: 'Activate Read Receipt - Pop Up',
            });
          }}
          onClose={() => {
            setShowPaymentModal(false);
          }}
        />
      </Modal>
      <Modal transparent animationType="fade" visible={showLoadingModal}>
        <LoadingModal />
      </Modal>
    </BottomSheetProvider>
  );
};

export default NonCSChatMessagesListScreen;
