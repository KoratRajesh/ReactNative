import { ReactNode, useEffect, useReducer, useRef, useState } from 'react';
import { Modal, Platform, ScrollView, View } from 'react-native';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';

import { Show, StyledText } from '@components';
import EmptyNewMatchTile from '../EmptyNewMatchTile';
import NewMatchTile from '../NewMatchTile';

import {
  useChatListQuery,
  useFetchInitData,
  useInitDataMutation,
  useRefreshOnScreenFocus,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';

import type { ChatListScreenNavigationProp } from '../../../../types';
import { useDatabase } from '@providers';
import { Chatroom } from '@db';
import { Q } from '@nozbe/watermelondb';
import withObservables from '@nozbe/with-observables';
import MatchTimerModal from '../MatchTimerModal';

const MS_IN_HOUR = 3600000;
const MS_IN_TWO_DAYS = 2 * 24 * MS_IN_HOUR;

const NewMatchesSection = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { refetch } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });
  const database = useDatabase();
  const chatroomsCollection = database.collections.get('chatrooms');
  const chatroomsQuery = chatroomsCollection.query(
    Q.and(
      Q.where('type', Q.oneOf(['MATCH', 'OUTREACH', 'EXTERNAL'])),
      Q.where('is_archived', false),
      Q.where('last_message_details', Q.eq(null)),
      Q.where('is_deleted', Q.notEq(true))
    )
  );
  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  useRefreshOnScreenFocus(refetch);

  return (
    <ChatListObserver
      chatroomsQuery={chatroomsQuery}
      navigation={navigation}
      selfUserId={selfUserId}
    />
  );
};

const ChatListObserver = withObservables(
  ['chatroomsQuery'],
  ({ chatroomsQuery }) => ({
    chatrooms: chatroomsQuery,
  })
)(
  ({
    chatrooms,
    selfUserId,
    navigation,
  }: {
    chatrooms: Chatroom[];
    selfUserId;
    navigation;
  }) => {
    const isEmpty = chatrooms ? chatrooms.length === 0 : true;
    const isFocused = useIsFocused();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isViewLoaded, setIsViewLoaded] = useState(false);
    const { mutate } = useInitDataMutation();
    const { data: userAppConfig } = useFetchInitData({
      select: (data) => data.userAppConfig,
    });
    const onClose = () => {
      setIsModalVisible(false);
      mutate({ firstTimeNewMatchModalShown: true });
    };

    const navigateToChatScreen = (chatRoomData: Chatroom) => {
      if (isModalVisible) {
        onClose();
      }
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: chatRoomData.chatroomId,
          lastMessage: chatRoomData.lastMessageDetails,
        },
      });
    };

    const filteredList = chatrooms.filter((c: Chatroom) => {
      const createdOn = JSON.parse(c.chatroom).createdOn;
      const msLeft = createdOn + MS_IN_TWO_DAYS - Date.now();
      return msLeft > 0;
    });
    const sortedList = filteredList.sort((a, b) => {
      const firstChatroom = a as Chatroom;
      const secondChatroom = b as Chatroom;

      const firstCreatedOn = JSON.parse(firstChatroom.chatroom).createdOn;
      const secondCreatedOn = JSON.parse(secondChatroom.chatroom).createdOn;

      return secondCreatedOn - firstCreatedOn;
    });
    const renderedTiles: ReactNode[] | null =
      selfUserId && chatrooms
        ? sortedList.map((chatRoomData) => {
            const chatRoomDetails = JSON.parse(chatRoomData.chatroom);
            const matchDetails = chatRoomDetails.userList.find(
              (userData) => userData.userId !== selfUserId
            );

            if (!matchDetails) {
              return null;
            }

            return (
              <NewMatchTile
                key={matchDetails.userId}
                createdAt={chatRoomDetails.createdOn}
                name={matchDetails.firstName}
                profilePicUrl={matchDetails.profilePicUrl}
                onPress={() => navigateToChatScreen(chatRoomData)}
              />
            );
          })
        : null;

    // To update the displayed timer whenever the user comes to the same screen.
    const [, rerender] = useReducer((value) => !value, false);
    useFocusEffect(rerender);

    const firstTimeRef = useRef(true);
    const listViewRef = useRef<View>(null);
    const [listCoordinates, setListCoordinates] = useState({
      pageX: 0,
      pageY: 0,
    });

    useEffect(() => {
      setTimeout(() => {
        if (listViewRef.current && isViewLoaded) {
          listViewRef.current.measure((_, __, ___, ____, pageX, pageY) => {
            setListCoordinates({
              pageX,
              pageY: Platform.OS === 'ios' ? pageY : pageY - 50,
            });
          });
        }
      }, 200);
    }, [isViewLoaded]);

    // To update the displayed timer after every half hour.
    useEffect(() => {
      const intervalId = setInterval(rerender, 30 * 60 * 1000);
      return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
      let timeout: NodeJS.Timeout;
      if (
        sortedList &&
        sortedList?.length > 0 &&
        sortedList.filter((c) => c.type === 'OUTREACH').length === 0 &&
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
    }, [sortedList, userAppConfig]);

    return (
      <>
        <Show when={(sortedList?.length ?? 0) > 0}>
          <View style={styles.wrapper}>
            <View style={styles.headingWrapper}>
              <View style={styles.titleWrapper}>
                <StyledText style={styles.heading} variant="h4">
                  {`New Matches ` +
                    (sortedList.length > 0
                      ? `(` + sortedList?.length + `)`
                      : '')}
                </StyledText>
                {/* <Show when={isChatAvailable}> */}
                {/* <View style={styles.countBadge}> */}
                {/* <StyledText variant="c1-m">{chatList?.length}</StyledText> */}
                {/* </View> */}
                {/* </Show> */}
              </View>
              <StyledText style={styles.subHeading} variant="b2-m">
                Make your move before time runs out
              </StyledText>
            </View>

            <ScrollView
              horizontal
              contentContainerStyle={styles.list}
              showsHorizontalScrollIndicator={false}
            >
              <Show when={isEmpty}>
                <>
                  <EmptyNewMatchTile />
                  <EmptyNewMatchTile />
                  <EmptyNewMatchTile />
                </>
              </Show>
              <View
                ref={listViewRef}
                collapsable={false}
                style={{ flexDirection: 'row', gap: 12 }}
                onLayout={() => setIsViewLoaded(true)}
              >
                {renderedTiles}
              </View>
            </ScrollView>
          </View>
        </Show>
        <Modal transparent visible={isModalVisible ? isFocused : false}>
          <MatchTimerModal listCoordinates={listCoordinates} onClose={onClose}>
            {renderedTiles?.slice(0, 3)}
          </MatchTimerModal>
        </Modal>
      </>
    );
  }
);

export default NewMatchesSection;
