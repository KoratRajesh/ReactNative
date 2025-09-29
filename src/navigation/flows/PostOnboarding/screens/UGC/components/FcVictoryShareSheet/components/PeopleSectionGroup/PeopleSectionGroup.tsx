import { BaseButton, Show } from '@components';
import {
  Community,
  ContactListQueryPageItem,
  RecentlySharedUser,
  sortChatRoomList,
  useShareVictoryMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useReducer, useState } from 'react';
import type { ChatRoom } from '@types';
import DMSection from '../DMSection';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { View } from 'react-native';
import reducer from './reducer';
import styles from './styles';
import { useRealm } from '@realm/react';
import { AnalyticsManager, EventEnum } from '@managers';
import { constants } from '@foundation';

const PeopleSectionGroup = ({ data, onSubmit, onSearchOpen }: Props) => {
  const [chatList, setChatList] = useState<ChatRoom[]>([]);
  const { mutate } = useShareVictoryMutation();
  const realm = useRealm();

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0  AND isArchived != true AND isDeleted != true',
      ['MATCH', 'FRIEND']
    );
    const filterMatchNotExpired = (objects) => {
      return objects
        .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
        .filter((chatroom) => {
          const isVisible =
            !chatroom?.invisibleToUserIds ||
            chatroom.invisibleToUserIds.length === 0;
          if (!isVisible) return false;
          if (chatroom?.type !== 'MATCH') return true;
          const msLeft =
            (chatroom?.expireAfter ??
              (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
            Date.now();
          const isDismissed = chatroom.dismissedUserIds?.includes(userId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          const isActive = hasLastMessage || msLeft > 0;
          return isActive;
        });
    };
    setChatList(sortChatRoomList(filterMatchNotExpired(filteredObjects)));
    filteredObjects.addListener((collection) => {
      setChatList(sortChatRoomList(filterMatchNotExpired(collection)));
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [realm, userId]);

  const [selectedData, setSelectedData] = useReducer(reducer, {
    recents: new Map<number, RecentlySharedUser>(),
    contacts: new Map<
      ContactListQueryPageItem['id'],
      ContactListQueryPageItem
    >(),
    chatRooms: new Map<ChatRoom['chatRoomId'], ChatRoom>(),
    communities: new Map<Community['chatroomId'], Community>(),
  });

  const chatRoomsSelectHandler = (item: ChatRoom) => {
    setSelectedData({ item, type: 'chatRooms' });
  };

  const selectedUsersCount =
    selectedData.chatRooms.size +
    selectedData.contacts.size +
    selectedData.recents.size +
    selectedData.communities.size;
  const hasSelectedContacts = selectedUsersCount > 0;
  const submitButtonLabel = `Send (${selectedUsersCount})`;

  const shareMemeWithSelectedUsers = () => {
    const selectedChatRoomList: string[] = [];
    selectedData.chatRooms.forEach((chatRoom) => {
      selectedChatRoomList.push(chatRoom.chatRoomId);
    });
    selectedData.recents.forEach((recentMatch) => {
      const chatRoom = chatList?.find((chatRoom) => {
        const chatroomData = chatRoom;
        chatroomData.userIds.includes(
          recentMatch.internalShareMeta.shareWithUserId
        );
      });
      if (chatRoom) {
        selectedChatRoomList.push(chatRoom.chatRoomId);
      }
    });
    if (selectedChatRoomList.length > 0) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FCVictoryCard,
        eventName: 'Internal Share',
        properties: {
          leaderboardId: data.leaderboardId,
          count: selectedChatRoomList.length,
        },
      });
      mutate({
        shareUrl: data.shareImage,
        leaderboardId: data.leaderboardId,
        chatroomIds: selectedChatRoomList,
        type: 'internal',
      });
    }
    Toast.show({
      type: 'successToast',
      text1: 'Woohoo!',
      text2: 'Victory shared successfully',
    });
    onSubmit();
  };

  return (
    <>
      {/* <View style={styles.contentWrapper}> */}

      {/* </View> */}
      <View style={styles.contentWrapper}>
        <DMSection
          chatList={chatList.slice(0, Math.min(10, chatList.length))}
          selectedRooms={selectedData.chatRooms}
          totalCount={chatList.length}
          onPressSearch={onSearchOpen}
          onSelect={chatRoomsSelectHandler}
        />
      </View>

      <Show when={hasSelectedContacts}>
        <View style={styles.buttonWrapper}>
          <BaseButton
            label={submitButtonLabel}
            onPress={shareMemeWithSelectedUsers}
          />
        </View>
      </Show>
    </>
  );
};

export default PeopleSectionGroup;
