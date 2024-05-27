import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Modal, Platform, View } from 'react-native';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';

import { Show, StyledText } from '@components';
import EmptyNewMatchTile from '../EmptyNewMatchTile';
import NewMatchTile from '../NewMatchTile';

import {
  sortChatRoomList,
  useChatListQuery,
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';

import type { ChatListScreenNavigationProp } from '../../../../types';
import { FlatList } from 'react-native-gesture-handler';
import MatchTimerModal from '../MatchTimerModal';
import { ChatRoom } from '@types';
import { useRealm } from '@realm/react';

const NewMatchesSection = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { mutate } = useInitDataMutation();
  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });
  const isFocused = useIsFocused();

  const realm = useRealm();
  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isEmpty == $1 AND isArchived != true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH'],
      true
    );

    setChatrooms(
      sortChatRoomList(
        filteredObjects.map((m) =>
          JSON.parse(m.chatroom as string)
        ) as ChatRoom[]
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          collection.map((m) => JSON.parse(m.chatroom as string)) as ChatRoom[]
        )
      );
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
    // const listener = filteredObjects.addListener((collection, changes) => {
    //   // Handle changes here
    //   console.log('Collection changed:', collection);
    // });
    // return () => {
    //   // Clean up the listener when the component unmounts
    // };
  }, [realm]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewLoaded, setIsViewLoaded] = useState(false);
  const [listCoordinates, setListCoordinates] = useState({
    pageX: 0,
    pageY: 0,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const listViewRef = useRef<View>(null);
  const firstTimeRef = useRef(true);
  const onClose = () => {
    setIsModalVisible(false);
    mutate({ firstTimeNewMatchModalShown: true });
  };

  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const isEmpty = chatrooms ? chatrooms.length === 0 : true;
  const dataToRender = useMemo(() => {
    if (!chatrooms || !selfUserId) return [1, 2, 3]; // To show 3 empty tiles
    return chatrooms;
  }, [chatrooms, selfUserId]);

  const renderItem = ({ item }) => {
    if (isEmpty) {
      return <EmptyNewMatchTile />;
    }
    const chatRoomDetails = item;
    const matchDetails = chatRoomDetails.userList.find(
      (userData) => userData.userId !== selfUserId
    );

    if (!matchDetails) {
      return null;
    }

    const navigateToChatScreen = () => {
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: item.chatRoomId,
          lastMessage: item.lastMessageDetails,
        },
      });
    };

    return (
      <NewMatchTile
        key={matchDetails.userId}
        createdAt={chatRoomDetails.createdOn}
        name={matchDetails.firstName}
        profilePicUrl={matchDetails.profilePicUrl}
        onPress={navigateToChatScreen}
      />
    );
  };

  // To update the displayed timer whenever the user comes to the same screen.
  const [, rerender] = useReducer((value) => !value, false);
  useFocusEffect(rerender);
  useEffect(() => {
    let timeout: NodeJS.Timeout;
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
    let timeout: NodeJS.Timeout;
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

  return (
    <>
      <Show when={(chatrooms?.length ?? 0) > 0}>
        <View style={styles.wrapper}>
          <View style={styles.headingWrapper}>
            <View style={styles.titleWrapper}>
              <StyledText style={styles.heading} variant="h4">
                {`New Matches ` +
                  (chatrooms ? `(` + chatrooms?.length + `)` : '')}
              </StyledText>
            </View>
            <StyledText style={styles.subHeading} variant="b2-m">
              Make your move before time runs out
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
        </View>
      </Show>
      <Modal transparent visible={isModalVisible ? isFocused : false}>
        <MatchTimerModal listCoordinates={listCoordinates} onClose={onClose}>
          <View style={styles.listWrapper}>
            <FlatList
              horizontal
              bounces={false}
              contentContainerStyle={styles.list}
              data={dataToRender.slice(0, 3)}
              renderItem={renderItem}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        </MatchTimerModal>
      </Modal>
    </>
  );
};

export default NewMatchesSection;
