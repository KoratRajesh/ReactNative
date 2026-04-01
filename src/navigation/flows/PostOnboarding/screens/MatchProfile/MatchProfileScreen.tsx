import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomSheetProvider,
  ChatIcon,
  PrimaryButton,
  RefreshIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Card, Header, RematchPurchaseSuccess } from './components';
import { Modal, Pressable, TouchableOpacity, View } from 'react-native';
import type { Props, RematchViewProps } from './types';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useGenieEventParams,
  useHideRematchMutation,
  useOtherUserReplyOnProfileQuery,
  useRematchMutation,
  useUserDetailsQuery,
  useViewProfileMutation,
} from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import { BlurView } from 'expo-blur';
import { ChatRoomIdProvider } from './providers';
import { LOTTIE_URI } from '../ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import MagicWand from '@components/oasis/Icon/MagicWand';
import { PurchasableGroupTypes } from '@types';
import { StackActions } from '@react-navigation/native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ReplyOnSectionContext } from '../../components/profile/PendingMatchCard/components/CardContent/CardContent';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

const MatchProfileScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[14], top),
  };
  const { data: availableItems } = useFetchAvailableItems();
  const { data: initData } = useFetchInitData();
  const totalTime = useMemo(() => {
    return initData?.newMatchExpiryTimeHours ?? 24;
  }, [initData?.newMatchExpiryTimeHours]);

  const availableRematch = useMemo(() => {
    return availableItems?.itemsAvailable?.rematch ?? 0;
  }, [availableItems?.itemsAvailable?.rematch]);

  const matchChatRoomId = route.params.chatRoomId;
  const matchId = route.params.userId;
  const from = route.params.from;
  const name = route.params.name ?? '';
  const showRematch = route.params.showRematch ?? false;
  const onPressSendReply = route.params.onPressSendReply;

  const chatIdeaCallback = route.params.chatIdeaCallback;
  const otherUserPronoun = route.params.otherUserPronoun;

  const { mutate } = useViewProfileMutation({});
  const navigateBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const navigateChat = useCallback(() => {
    navigation.replace('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: matchChatRoomId,
        lastMessage: route.params.lastMessage,
        createdOn: route.params.createdOn,
        usermatchType: route.params.usermatchType,
      },
    });
  }, [
    matchChatRoomId,
    navigation,
    route.params.createdOn,
    route.params.lastMessage,
    route.params.usermatchType,
  ]);
  const { data: replyOnProfileEnable } = useOtherUserReplyOnProfileQuery({
    userId: matchId,
  });

  const { mutate: dismissChatroom } = useHideRematchMutation();
  const { mutate: rematch, isLoading: isRemathcing } = useRematchMutation({
    onSuccess: (data) => {
      if (data.is_activated_now) {
        navigateChat();
      } else {
        if (route.params.showDeletedModal) route.params.showDeletedModal();
        navigateBack();
      }
    },
  });

  // ⚠️ When adding new GroupType payments to this screen,
  // ensure the success modal is handled correctly based on the payment type.
  // const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [rematchesBought, setRematchesBought] = useState<number>(0);
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const onPaymentSuccess = useCallback(
    (
      type: PurchasableGroupTypes | '',
      label: string,
      didBuyAnything?: boolean
    ) => {
      if (didBuyAnything) {
        // setType(type);
        setInvoiceTitle(label);
        const match = label.match(/\b(\d+)\b/);
        const quantity = match ? parseInt(match[1], 10) : 0;
        setRematchesBought(quantity);
        setIsInvoiceModalVisible(true);
      }
    },
    []
  );
  const onDismissModal = () => {
    setIsInvoiceModalVisible(false);
  };

  const onPressModalRematch = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.RematchPopup,
      eventName: 'Rematch',
      properties: {
        rematches_bought: rematchesBought,
      },
    });
    onDismissModal();
    callRematch();
  };

  const onPressRematch = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchesTab,
      eventName: 'Rematch',
    });
    callRematch();
  };

  const callRematch = async () => {
    if (availableRematch > 0) {
      rematch({ chatRoomId: matchChatRoomId });
    } else {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'REMATCH',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'Rematch screen',
          otherUserId: matchId,
        },
      });
    }
  };

  const onPressDismissChatroom = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchesTab,
      eventName: 'Dismiss Chatroom',
    });
    dismissChatroom({
      chatRoomId: matchChatRoomId,
    });
    setTimeout(() => {
      navigateBack();
    }, 400);
  };

  useEffect(() => {
    if (matchId)
      mutate({
        payload: {
          flow_name:
            from == 'schmoozedYou' ? 'SY_POST_MATCH_VIEW' : 'CHAT_PROFILE_VIEW',
          other_user_ids: [matchId],
        },
      });
  }, [from, matchId, mutate]);
  const navigateToPrevScreen = () => {
    if (from == 'schmoozedYou') {
      navigation.dispatch(StackActions.pop(2));
      return;
    }
    navigateBack();
  };
  const { data: userData } = useUserDetailsQuery();
  const { getCommonProperties } = useGenieEventParams({
    chatRoomId: matchChatRoomId,
    selfId: userData.userId,
    otherUserId: matchId,
  });
  const onChatIdeaPress = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
    chatIdeaCallback?.();
    AnalyticsManager.logEvent({
      eventType: EventEnum.DATING_COACH_TOOLTIP,
      eventName: 'Clicked',
      properties: {
        ...getCommonProperties(),
        source: 'u2_profile',
      },
    });
  }, [chatIdeaCallback, getCommonProperties, navigation]);

  useEffect(() => {
    if (typeof chatIdeaCallback === 'function') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_TOOLTIP,
        eventName: 'Appeared',
        properties: {
          ...getCommonProperties(),
          source: 'u2_profile',
        },
      });
    }
  }, [chatIdeaCallback, getCommonProperties]);

  const handleReplyPress = useCallback(
    (meta: ProfileSectionReplyMeta) => {
      if (onPressSendReply) onPressSendReply(meta);
      navigateBack();
    },
    [navigateBack, onPressSendReply]
  );

  const showReplyButton = useMemo(() => {
    return !showRematch && replyOnProfileEnable;
  }, [replyOnProfileEnable, showRematch]);

  return (
    <ChatRoomIdProvider chatRoomId={matchChatRoomId}>
      <BottomSheetProvider>
        <ScreenFrame screenName="Chat-Other user profile screen">
          <View style={[styles.wrapper, wrapperStyle]}>
            <Header onBackPress={navigateToPrevScreen} />
            <ReplyOnSectionContext.Provider value={handleReplyPress}>
              <Card
                showRematch={showRematch}
                showReplyButton={showReplyButton}
                userId={matchId}
                paddingBottom={
                  typeof chatIdeaCallback === 'function' ? 112 : undefined
                }
              />
            </ReplyOnSectionContext.Provider>
            <Show when={showRematch}>
              <RematchView
                availableRematch={availableRematch}
                isLoading={isRemathcing}
                name={name}
                totalTime={totalTime}
                onPressDismissChatroom={onPressDismissChatroom}
                onPressRematch={onPressRematch}
              />
            </Show>
          </View>
          <Modal
            statusBarTranslucent
            transparent
            animationType="fade"
            visible={isInvoiceModalVisible}
          >
            <RematchPurchaseSuccess
              label={invoiceTitle}
              name={name}
              onDismiss={onDismissModal}
              onPressRematch={onPressModalRematch}
            />
          </Modal>
          {typeof chatIdeaCallback === 'function' && (
            <View
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 112,
                padding: dimensions[5],
                paddingBottom: dimensions[5],
              }}
            >
              <BlurView
                experimentalBlurMethod="dimezisBlurView"
                tint="light"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  bottom: 0,
                }}
              />
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: dimensions[3],
                  backgroundColor: colors.background.white,
                  borderRadius: borderRadii.md,
                }}
                onPress={onChatIdeaPress}
              >
                <AnimatedLottieView
                  autoPlay
                  cacheComposition
                  loop
                  source={{ uri: LOTTIE_URI }}
                  style={{
                    width: 40,
                    height: 40,
                  }}
                />
                <StyledText
                  numberOfLines={2}
                  variant="b1-m"
                  style={{
                    color: colors.primary.yaleBlue,
                    maxWidth: '75%',
                    marginLeft: dimensions[3],
                  }}
                >
                  Want chat ideas based on {otherUserPronoun || ''} profile?
                </StyledText>

                <View
                  style={{
                    padding: dimensions[1],
                    flex: 1,
                    alignItems: 'flex-end',
                  }}
                >
                  <MagicWand
                    showBackground
                    fillColor={colors.background.white}
                    strokeColor={colors.background.white}
                  />
                </View>
              </TouchableOpacity>
            </View>
          )}
        </ScreenFrame>
      </BottomSheetProvider>
    </ChatRoomIdProvider>
  );
};

const RematchView = React.memo(
  ({
    onPressRematch,
    onPressDismissChatroom,
    isLoading,
    availableRematch,
    totalTime,
    name,
  }: RematchViewProps) => {
    const { bottom } = useSafeAreaInsets();
    const bottomStyle = {
      paddingBottom: Math.max(dimensions[5], bottom),
    };
    const title =
      availableRematch > 0
        ? `You have ${availableRematch} rematch left!`
        : `⏱️ This match expired since you didn’t text them within ${totalTime}hrs`;

    return (
      <View style={[styles.rematchWrapper, bottomStyle]}>
        <StyledText style={styles.rematchTitle} variant="b2-m">
          {title}
        </StyledText>
        <View style={styles.buttonsWrap}>
          <PrimaryButton
            isLoading={isLoading}
            label={availableRematch > 0 ? `Rematch ${name}` : `Rematch`}
            size="lg"
            icon={
              availableRematch ? (
                <ChatIcon color={colors.common.white} size={16} />
              ) : (
                <View style={styles.refreshIcon}>
                  <RefreshIcon />
                </View>
              )
            }
            onPress={onPressRematch}
          />
          <Pressable
            style={styles.dismissChatroom}
            onPress={onPressDismissChatroom}
          >
            <StyledText style={styles.dismissChatroomTitle}>Dismiss</StyledText>
          </Pressable>
        </View>
      </View>
    );
  }
);

export default MatchProfileScreen;
