import { CrossIcon, Show, StyledText } from '@components';
import {
  sortChatRoomList,
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { Modal, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from '@d11/react-native-fast-image';
import { colors, constants } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { useRealm } from '@realm/react';
import { ChatRoom } from '@types';
import { emitDeepLink } from '@utils';
import { FlatList } from 'react-native-gesture-handler';
import type { ChatListScreenNavigationProp } from '../../../../types';
import EmptyNewMatchTile from '../EmptyNewMatchTile';
import MatchTimerModal from '../MatchTimerModal';
import NewMatchTile from '../NewMatchTile';
import RematchUserDeleteModal from '../RematchUserDeleteModal';
import styles from './styles';
import { AskAiTooltipProps, NewMatchesSectionProps } from './types';

const NewMatchesSection = ({ visible }: NewMatchesSectionProps) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { mutate } = useInitDataMutation();
  const { data: initData } = useFetchInitData();
  const totalTime = useMemo(() => {
    return initData?.newMatchExpiryTimeHours ?? 24;
  }, [initData?.newMatchExpiryTimeHours]);

  const isFocused = useIsFocused();
  const { data: selfUserId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const realm = useRealm();
  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const { active_matches, expired_matches } = useMemo(() => {
    const now = Date.now();
    let active = 0;
    let inactive = 0;
    for (const chatroom of chatrooms) {
      const createdAt = chatroom?.createdOn ?? 0;
      const expireAfter = chatroom?.expireAfter;
      const expiryAt = expireAfter ?? createdAt + constants.MS_IN_TWO_DAYS;
      const msLeft = expiryAt - now;
      if (msLeft > 0) {
        active++;
      } else {
        inactive++;
      }
    }
    return { active_matches: active, expired_matches: inactive };
  }, [chatrooms]);

  const logProfileClickedEvent = useCallback(
    (msLeft: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsScreen,
        eventName: 'Profile Clicked',
        properties: {
          match_state: msLeft > 0 ? 'active' : 'expired',
          active_matches,
          expired_matches,
        },
      });
    },
    [active_matches, expired_matches]
  );

  const shownAskAiTooltipInNewMatch = useMemo(() => {
    return initData?.userAppConfig?.shownAskAiTooltipInNewMatch ?? false;
  }, [initData?.userAppConfig?.shownAskAiTooltipInNewMatch]);

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isEmpty == $1 AND isArchived != true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS'],
      true
    );

    setChatrooms(
      sortChatRoomList(
        filteredObjects
          .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
          .filter((chatroom) => {
            const msLeft =
              (chatroom?.expireAfter ??
                (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
              Date.now();
            const isDismissed = chatroom.dismissedUserIds?.includes(selfUserId);
            if (msLeft < 0 && isDismissed) return false;
            return true;
          })
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          collection
            .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
            .filter((chatroom) => {
              const msLeft =
                (chatroom?.expireAfter ??
                  (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                Date.now();
              const isDismissed =
                chatroom.dismissedUserIds?.includes(selfUserId);
              if (msLeft < 0 && isDismissed) return false;
              return true;
            })
        )
      );
    });

    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [realm, selfUserId]);

  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const [userName, setUserName] = useState('');

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewLoaded, setIsViewLoaded] = useState(false);
  const [listCoordinateY, setListCoordinateY] = useState(0);
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const listViewRef = useRef<View>(null);
  const firstTimeRef = useRef(true);
  const onClose = () => {
    setIsModalVisible(false);
    mutate({ firstTimeNewMatchModalShown: true });
  };

  const isEmpty = chatrooms ? chatrooms.length === 0 : true;
  const dataToRender = useMemo(() => {
    if (!chatrooms || !selfUserId) return [];
    return chatrooms;
  }, [chatrooms, selfUserId]);

  const renderItem = ({ item }) => {
    if (isEmpty) {
      return <EmptyNewMatchTile />;
    }
    const chatRoomDetails = item;
    const matchDetails = chatRoomDetails?.userList?.find(
      (userData) => userData.userId !== selfUserId
    );

    if (!matchDetails) {
      return null;
    }

    const onUserDeleted = () => {
      setShowDeleteUserModal(true);
    };

    const navigateToChatScreen = () => {
      const msLeft =
        (item?.expireAfter ??
          (item.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) - Date.now();
      logProfileClickedEvent(msLeft);
      if (msLeft > 0) {
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: item.chatRoomId,
            lastMessage: item.lastMessageDetails,
            createdOn: item.createdOn,
            usermatchType: chatRoomDetails.u1MatchActionType,
          },
        });
      } else {
        const matchDetails = chatRoomDetails?.userList?.find(
          (userData) => userData.userId !== selfUserId
        );
        if (matchDetails && matchDetails.userId !== 18868) {
          const name = matchDetails.firstName ?? '';
          setUserName(name);
          navigation.navigate('MatchProfile', {
            chatRoomId: item.chatRoomId,
            userId: matchDetails.userId,
            showRematch: true,
            name: name,
            lastMessage: item.lastMessageDetails,
            createdOn: item.createdOn,
            usermatchType: chatRoomDetails.u1MatchActionType,
            showDeletedModal: onUserDeleted,
          });
        }
      }
    };

    return (
      <NewMatchTile
        key={matchDetails.userId}
        createdAt={chatRoomDetails.createdOn}
        expireAfter={chatRoomDetails?.expireAfter}
        matchtype={chatRoomDetails.u1MatchActionType}
        profilePicUrl={matchDetails.profilePicUrl}
        totalTime={totalTime}
        onPress={navigateToChatScreen}
      />
    );
  };

  const renderModalItem = ({ item }) => {
    if (isEmpty) {
      return <EmptyNewMatchTile />;
    }
    const chatRoomDetails = item;
    const matchDetails = chatRoomDetails?.userList?.find(
      (userData) => userData.userId !== selfUserId
    );
    if (!matchDetails) {
      return null;
    }
    const navigateToChatScreen = () => {
      setIsModalVisible(false);
    };

    return (
      <View style={styles.introOuter}>
        <View style={styles.introOuterInside}>
          <NewMatchTile
            key={matchDetails.userId}
            createdAt={chatRoomDetails.createdOn}
            expireAfter={chatRoomDetails?.expireAfter}
            matchtype={chatRoomDetails.u1MatchActionType}
            profilePicUrl={matchDetails.profilePicUrl}
            totalTime={totalTime}
            onPress={navigateToChatScreen}
          />
        </View>
      </View>
    );
  };

  // To update the displayed timer whenever the user comes to the same screen.
  const [, rerender] = useReducer((value) => !value, false);
  useFocusEffect(rerender);
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (listViewRef.current && isViewLoaded) {
        listViewRef.current.measure((_, __, ___, ____, pageX, pageY) => {
          setListCoordinateY(pageY);
        });
      }
    }, 200);
    return () => {
      clearTimeout(timeout);
    };
  }, [isViewLoaded]);

  // To update the displayed timer after every half hour.
  useEffect(() => {
    const intervalId = setInterval(rerender, 30 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);
  useEffect(() => {
    let timeout: number;
    if (
      chatrooms &&
      chatrooms?.length > 0 &&
      chatrooms.filter((c) => c.type === 'OUTREACH').length === 0 &&
      firstTimeRef.current &&
      userAppConfig &&
      !userAppConfig?.firstTimeNewMatchModalShown
    ) {
      timeout = setTimeout(() => {
        setIsModalVisible(true);
        firstTimeRef.current = false;
      }, 1000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [chatrooms, userAppConfig]);

  const onUserDeleted = () => {
    setShowDeleteUserModal(true);
  };

  const onPressAskAI = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'New match - Clicked Ask Schmooze AI',
      properties: {
        matches_in_queue: dataToRender.length,
        version: 'v2',
      },
    });
    if (dataToRender.length > 0) {
      const item = dataToRender[0];
      const msLeft =
        (item?.expireAfter ??
          (item?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) - Date.now();
      if (msLeft > 0) {
        onPressCloseAskAI();
        emitDeepLink({
          type: 'chat',
          chatRoomId: item.chatRoomId,
          lastMessage: item.lastMessageDetails,
          selectedTab: 1,
        });
      } else {
        const matchDetails = item?.userList?.find(
          (userData) => userData.userId !== selfUserId
        );
        if (matchDetails && matchDetails.userId !== 18868) {
          const name = matchDetails.firstName ?? '';
          setUserName(name);
          navigation.navigate('MatchProfile', {
            chatRoomId: item.chatRoomId,
            userId: matchDetails.userId,
            showRematch: true,
            name: name,
            lastMessage: item.lastMessageDetails,
            createdOn: item.createdOn,
            usermatchType: item.u1MatchActionType,
            showDeletedModal: onUserDeleted,
          });
        }
      }
    }
  };

  const onPressCloseAskAI = () => {
    mutate({
      shownAskAiTooltipInNewMatch: true,
    });
  };

  const hasContent = (chatrooms?.length ?? 0) > 0;
  const animatedMaxHeight = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    maxHeight: animatedMaxHeight.value,
    overflow: 'hidden',
  }));

  useEffect(() => {
    animatedMaxHeight.value = withTiming(hasContent && visible ? 500 : 0, {
      duration: 300,
    });
  }, [hasContent, visible, animatedMaxHeight]);

  return (
    <>
      <Animated.View style={animatedStyle}>
        <View style={styles.wrapper}>
          <View style={styles.titleWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/chat-list-screen/matches.webp')}
              style={styles.datesIcon}
            />
            <StyledText style={styles.heading}>
              {`New Matches ` +
                (chatrooms ? `(` + chatrooms?.length + `)` : '')}
            </StyledText>
          </View>
          <View
            ref={listViewRef}
            collapsable={false}
            style={styles.listWrapper}
            onLayout={() => setIsViewLoaded(true)}
          >
            <FlatList
              horizontal
              bounces={false}
              contentContainerStyle={styles.list}
              data={dataToRender}
              renderItem={renderItem}
              showsHorizontalScrollIndicator={false}
            />
          </View>
          <Show when={!shownAskAiTooltipInNewMatch && active_matches > 0}>
            <AskAINudgeTooltip
              onClose={onPressCloseAskAI}
              onTapAsk={onPressAskAI}
            />
          </Show>
        </View>
      </Animated.View>
      <Modal transparent visible={isModalVisible ? isFocused : false}>
        <MatchTimerModal pageY={listCoordinateY} onClose={onClose}>
          <View style={styles.listWrapper}>
            <FlatList
              horizontal
              bounces={false}
              contentContainerStyle={styles.modalList}
              data={dataToRender.slice(0, 1)}
              renderItem={renderModalItem}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        </MatchTimerModal>
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showDeleteUserModal ? isFocused : false}
      >
        <RematchUserDeleteModal
          name={userName}
          onDismiss={() => {
            setShowDeleteUserModal(false);
          }}
        />
      </Modal>
    </>
  );
};

const AskAINudgeTooltip = ({ onClose, onTapAsk }: AskAiTooltipProps) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DATING_COACH_TOOLTIP,
      eventName: 'Appeared',
    });
  }, []);
  return (
    <View style={{ top: -8 }}>
      <View style={{ left: 48 }}>
        <Tip color={colors.common.white} size={8} tipPosition="up" />
      </View>
      <Pressable style={styles.askAIWrap} onPress={onTapAsk}>
        <StyledText
          style={{ color: colors.typography.vampireBlack }}
          variant="b2-m"
        >
          {`Not sure what to text?`}
          <StyledText
            style={{ color: colors.primary.blueShadesBlue_4 }}
            variant="b2-m"
          >
            {` Ask Dating Coach`}
          </StyledText>
        </StyledText>
        <Pressable onPress={onClose}>
          <CrossIcon color={colors.typography.tDisabled} />
        </Pressable>
      </Pressable>
    </View>
  );
};

export default NewMatchesSection;
