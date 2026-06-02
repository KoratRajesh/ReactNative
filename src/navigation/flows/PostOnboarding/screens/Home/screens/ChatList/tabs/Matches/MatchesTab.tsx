import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
} from '@components';
import { ConversationsSection, MatchesEmptyStates } from './components';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { withTiming } from 'react-native-reanimated';
import {
  useOptionalTabBarVisibility,
  useTabBarScrollHandler,
} from '../../../../providers/TabBarVisibilityProvider';
import { SHOW_LANGUAGE_SELECTION_KEY } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { borderRadii, colors, constants, dimensions } from '@foundation';
import {
  sortChatRoomList,
  useAppAssets,
  useChatListQuery,
  useGenieEventParams,
  useReferralNudgeTrigger,
  useUserDetailsQuery,
} from '@hooks';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatRoom } from '@types';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { emitDeepLink } from '@utils/deepLinkingUtils';
import styles from './styles';
import { useRealm } from '@realm/react';
import { ReferralBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { useFocusEffect } from '@react-navigation/native';
const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

const MatchesTab = ({
  maxVisibleConversations,
  setShowLinearGradient,
}: Props) => {
  const visibilityContext = useOptionalTabBarVisibility();
  const scrollHandler = useTabBarScrollHandler();
  useFocusEffect(
    useCallback(() => {
      return () => {
        if (visibilityContext) {
          visibilityContext.translateY.value = withTiming(0, { duration: 300 });
        }
      };
    }, [visibilityContext])
  );

  const [showAskAiFloatingButton, setShowAskAiFloatingButton] = useState(false);
  const chatRoomSheetRef = useRef<BottomModalRef>(undefined);
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const [chatRoomBooleans, setChatRoomBooleans] = useState({
    hasMatches: false,
    hasOutreach: false,
  });

  const [refreshing, setRefreshing] = useState(false);

  const { refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const realm = useRealm();
  const { data: userData } = useUserDetailsQuery();
  const referralSheetRef = useRef<BottomSheetRef>(null);
  useReferralNudgeTrigger({
    sheetRef: referralSheetRef,
    userId: userData?.userId,
    gender: userData?.gender,
    isActive: true,
  });

  const calculateHasMatches = useCallback(
    (list) => {
      if (!list) return;
      if (list.length === 0) return;

      const hasOutreach = list.some((chatroom) => chatroom.type === 'OUTREACH');
      const hasMatches = list.some((chatroom) => {
        if (chatroom.type === 'MATCH') {
          const msLeft =
            (chatroom?.expireAfter ??
              (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
            Date.now();
          const isDismissed = chatroom.dismissedUserIds?.includes(userId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          return true;
        }
        return chatroom.type === 'REWARDS' || chatroom.type === 'EXTERNAL';
      });
      setChatRoomBooleans({
        hasMatches,
        hasOutreach,
      });
    },
    [userId]
  );

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS']
    );
    calculateHasMatches(filteredObjects);

    filteredObjects.addListener((collection) => {
      calculateHasMatches(collection);
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [calculateHasMatches, realm]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetchNewMatches();
      refreshConversations();
      setRefreshing(false);
    }, 2000);
  }, [refetchNewMatches, refreshConversations]);
  // const { getCommonProperties } = useGenieEventParams();
  // const openChatRoomsSheet = useCallback(async () => {
  //   chatRoomSheetRef.current?.present();
  //   setShowLinearGradient?.(true);
  //   const value = await AsyncStorage.getItem(SHOW_LANGUAGE_SELECTION_KEY);
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.CHAT_SCREEN,
  //     eventName: 'Ask AI CTA click',
  //     properties: {
  //       first_time_user: !value ? 'yes' : 'no',
  //       cta: 'dating_coach',
  //       ...getCommonProperties(),
  //     },
  //   });
  // }, [getCommonProperties, setShowLinearGradient]);
  const _setShowAskAiFloatingButton = useCallback(
    (value: boolean) => {
      if (value !== showAskAiFloatingButton) {
        setShowAskAiFloatingButton(true);
      }
    },
    [showAskAiFloatingButton]
  );
  return (
    <Show
      when={!chatRoomBooleans.hasMatches}
      fallback={
        <MatchesEmptyStates hasOutreach={chatRoomBooleans.hasOutreach} />
      }
    >
      <BottomSheet ref={referralSheetRef} paddingBottom={0}>
        <ReferralBottomSheet
          isChatNudge
          heading="Invite and help your single friend find a match"
          source="matchesTab"
        />
      </BottomSheet>
      <AnimatedScrollView
        contentContainerStyle={styles.wrapper}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onScroll={scrollHandler}
      >
        <ConversationsSection maxVisibleCount={maxVisibleConversations} />
      </AnimatedScrollView>
      {/* {!!showAskAiFloatingButton && (
        <AskAiFloatingButton onPress={openChatRoomsSheet} />
      )} */}
      <ChatRoomSheet
        ref={chatRoomSheetRef}
        setShowAskAiFloatingButton={_setShowAskAiFloatingButton}
        setShowLinearGradient={setShowLinearGradient}
      />
    </Show>
  );
};

export default MatchesTab;
const filterId = 18868;
const ChatRoomSheet = React.memo(
  ({
    ref,
    setShowAskAiFloatingButton,
    setShowLinearGradient,
  }: {
    setShowLinearGradient: (value: boolean) => void;
    ref: React.RefObject<BottomModalRef>;
    setShowAskAiFloatingButton: (value: boolean) => void;
  }) => {
    const { data: userId = -1 } = useUserDetailsQuery({
      select: (data) => data.userId,
      notifyOnChangeProps: ['data'],
    });
    const { data: icon } = useAppAssets({
      select: (data) => data.other['new-contact-icon'],
    });
    const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
    const realm = useRealm();
    useEffect(() => {
      const messageObject = realm.objects('Chatroom');
      const filteredObjects = messageObject.filtered(
        'type IN $0 AND isArchived != true AND isDeleted != true',
        ['MATCH']
      );

      setChatrooms(
        sortChatRoomList(
          filteredObjects
            .map((m) => JSON.parse(m.chatroom as string))
            .filter((chatroom) => {
              const msLeft =
                (chatroom?.expireAfter ??
                  (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                Date.now();
              const isDismissed = chatroom.dismissedUserIds?.includes(userId);
              const hasMessage = !!chatroom?.lastMessageDetails;
              if (msLeft < 0 && !hasMessage && isDismissed) return false;
              return (
                !chatroom.userIds?.includes(filterId) &&
                !chatroom?.invisibleToUserIds?.length &&
                !chatroom?.isDeleted &&
                !chatroom?.isClosed &&
                (hasMessage || msLeft > 0)
              );
            }) as ChatRoom[]
        )
      );
      filteredObjects.addListener((collection) => {
        setChatrooms(
          sortChatRoomList(
            collection
              .map((m) => JSON.parse(m.chatroom as string))
              .filter((chatroom) => {
                const msLeft =
                  (chatroom?.expireAfter ??
                    (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                  Date.now();
                const isDismissed = chatroom.dismissedUserIds?.includes(userId);
                const hasMessage = !!chatroom?.lastMessageDetails;
                if (msLeft < 0 && !hasMessage && isDismissed) return false;
                return (
                  !chatroom.userIds?.includes(filterId) &&
                  !chatroom?.invisibleToUserIds?.length &&
                  !chatroom?.isDeleted &&
                  !chatroom?.isClosed &&
                  (hasMessage || msLeft > 0)
                );
              }) as ChatRoom[]
          )
        );
      });
    }, [realm, userId]);
    useEffect(() => {
      if (chatrooms.length) {
        setShowAskAiFloatingButton(true);
      } else {
        setShowAskAiFloatingButton(false);
      }
    }, [chatrooms, setShowAskAiFloatingButton]);
    const keyExtractor = (item: ChatRoom) => item.chatRoomId.toString();
    const profileImageSource = useMemo(
      () => (profilePicUrl: string) =>
        profilePicUrl?.includes('cloudinary')
          ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
              profilePicUrl
            )}`
          : profilePicUrl,
      []
    );
    const { getCommonProperties } = useGenieEventParams();
    const navigateToChatRoom = useCallback(
      async (data) => {
        ref.current?.dismiss();
        emitDeepLink({
          type: 'chat',
          chatRoomId: data.chatRoomId,
          lastMessage: data.lastMessage,
          selectedTab: 1,
        });
        const value = await AsyncStorage.getItem(SHOW_LANGUAGE_SELECTION_KEY);
        AnalyticsManager.logEvent({
          eventType: EventEnum.CHATROOM_SELECTION_BS,
          eventName: 'Select Chatroom',
          properties: {
            ...getCommonProperties(),
            first_time_user: !value ? 'yes' : 'no',
            chatroom_id: data.chatRoomId,
          },
        });
      },
      [getCommonProperties, ref]
    );
    const renderItem = ({ item: chatRoomDetails }) => {
      const chatroom = chatRoomDetails;
      if (!chatroom) {
        return null;
      }
      const isDeleted =
        (chatroom.invisibleToUserIds?.length ?? 0) > 0 || chatroom.isClosed;
      const otherUser = chatroom.userList.find((user) => {
        return user.userId !== userId;
      });
      return (
        <TouchableOpacity
          hitSlop={dimensions[4]}
          style={{
            width: 40,
            margin: dimensions[2],
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => navigateToChatRoom(chatroom)}
        >
          <FastImage
            source={{
              uri: isDeleted
                ? icon ?? ''
                : profileImageSource(otherUser?.profilePicUrl) ?? '',
            }}
            style={{
              width: dimensions[10],
              height: dimensions[10],
              borderRadius: borderRadii.full,
            }}
          />
          <StyledText
            numberOfLines={1}
            style={{ color: colors.primary.yaleBlue, marginTop: dimensions[2] }}
            variant="c1-m"
          >
            {otherUser?.firstName}
          </StyledText>
        </TouchableOpacity>
      );
    };
    return (
      <BottomModal ref={ref} onDismiss={() => setShowLinearGradient?.(false)}>
        <View style={{ height: 44 }} />
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={{
            top: -40,
            height: 80,
            aspectRatio: 1,
            alignSelf: 'center',
            position: 'absolute',
          }}
        />
        <View style={{ padding: dimensions[3], overflow: 'hidden' }}>
          <StyledText style={{ marginBottom: dimensions[3] }} variant="h4">
            Our{' '}
            <StyledText style={{ color: colors.primary.yaleBlue }} variant="h4">
              Dating Coach
            </StyledText>{' '}
            can help you chat. Select a match & get started
          </StyledText>
          <FlatList
            horizontal
            data={chatrooms}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </BottomModal>
    );
  }
);
// const AskAiFloatingButton = React.memo(
//   ({ onPress }: { onPress: () => void }) => {
//     return (
//       <TouchableOpacity
//         hitSlop={dimensions[4]}
//         style={{
//           paddingVertical: dimensions[2],
//           paddingHorizontal: dimensions[3],
//           position: 'absolute',
//           bottom: dimensions[20],
//           right: dimensions[4],
//           backgroundColor: colors.primary.blueShadesBlue_3,
//           borderRadius: borderRadii.lg,
//           flexDirection: 'row',
//           alignItems: 'center',
//           gap: dimensions[1],
//         }}
//         onPress={onPress}
//       >
//         <FastImage
//           resizeMode="contain"
//           source={require('@images/chat-screen/dating-coach.webp')}
//           style={{ height: 16, aspectRatio: 1 }}
//         />
//         <StyledText style={{ color: colors.common.white }} variant="b1-m">
//           Dating coach
//         </StyledText>
//       </TouchableOpacity>
//     );
//   }
// );
