import { useEffect, useReducer, useRef, useState } from 'react';
import { Modal, View } from 'react-native';

import DMSection from '../DMSection';

import { BaseButton, Show } from '@components';

import {
  ContactListQueryPageItem,
  RecentlySharedUser,
  SHAREABLE_PLATFORM_LIST,
  useShareMemeMutation,
} from '@hooks';

import reducer from './reducer';

import styles from './styles';

import type { Props } from './types';
import type { ChatRoom } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';

import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { Chatroom } from '@db';
import { useDatabase } from '@providers';
import { Q } from '@nozbe/watermelondb';
import Toast from 'react-native-toast-message';

const PeopleSectionGroup = ({ data, onSubmit, onSearchOpen }: Props) => {
  const database = useDatabase();

  const [chatList, setChatList] = useState<Chatroom[]>([]);

  useEffect(() => {
    database
      .get('chatrooms')
      .query(
        Q.and(
          Q.where('is_archived', false),
          Q.where('is_deleted', Q.notEq(true)),
          Q.where('type', Q.notEq('OUTREACH'))
        )
      )
      .then((chatrooms) => {
        const list = chatrooms as Chatroom[];
        const filteredList: Chatroom[] = [];
        for (const item of list) {
          const parsedItem = JSON.parse(item.chatroom);
          if (parsedItem.invisibleToUserIds.length <= 0) {
            filteredList.push(item);
          }
        }
        const sortedList = filteredList.sort(
          (firstChatRoom, secondChatRoom) => {
            const first = JSON.parse(firstChatRoom.chatroom);
            const second = JSON.parse(secondChatRoom.chatroom);
            const firstRoomTimestamp =
              first.lastMessageDetails?.updatedAt ?? first.createdOn;
            const secondRoomTimestamp =
              second.lastMessageDetails?.updatedAt ?? second.createdOn;

            return secondRoomTimestamp - firstRoomTimestamp;
          }
        );
        setChatList(sortedList as Chatroom[]);
      });
  }, [database]);

  const [selectedData, setSelectedData] = useReducer(reducer, {
    recents: new Map<number, RecentlySharedUser>(),
    contacts: new Map<
      ContactListQueryPageItem['id'],
      ContactListQueryPageItem
    >(),
    chatRooms: new Map<ChatRoom['chatRoomId'], ChatRoom>(),
  });

  const chatRoomsSelectHandler = (item: ChatRoom) => {
    setSelectedData({ item, type: 'chatRooms' });
  };

  const selectedUsersCount =
    selectedData.chatRooms.size +
    selectedData.contacts.size +
    selectedData.recents.size;
  const hasSelectedContacts = selectedUsersCount > 0;
  const submitButtonLabel = `Send (${selectedUsersCount})`;

  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const { mutate, isLoading } = useShareMemeMutation();

  const shareMemeWithSelectedUsers = () => {
    const textPlatformData = SHAREABLE_PLATFORM_LIST.find(
      (platform) => platform.name === 'Text'
    );

    const selectedContactList: Parameters<typeof mutate>[0]['contactList'] = [];
    const selectedContactWithoutNameList: Parameters<
      typeof mutate
    >[0]['contactsWithoutName'] = [];

    selectedData.contacts.forEach((contact) => {
      if (contact.name) {
        selectedContactList.push({
          contactName: contact.name,
          contactNo: contact.phoneNumbers?.[0].number ?? '',
        });
      } else {
        selectedContactWithoutNameList.push(
          contact.phoneNumbers?.[0].number ?? ''
        );
      }
    });

    if (
      selectedContactList.length > 0 ||
      selectedContactWithoutNameList.length > 0
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ShareBottomSheet,
        eventName: 'Share with Contacts',
        properties: {
          postId: data.id,
          screen: data.screen,
          shareUrl: data.shareUrl,
          contactList: [
            ...selectedContactList,
            ...selectedContactWithoutNameList,
          ],
        },
      });
      mutate({
        contentType: data.type,
        contentUrl: data.shareUrl,
        memeId: data.id,
        platformId: textPlatformData?.id ?? 1,
        platformName: textPlatformData?.name ?? 'Text',
        type: 'external',
        contactList: selectedContactList,
        contactsWithoutName: selectedContactWithoutNameList,
        flow: data.flow,
      });
    }

    const selectedChatRoomList: string[] = [];
    selectedData.chatRooms.forEach((chatRoom) => {
      selectedChatRoomList.push(chatRoom.chatRoomId);
    });
    selectedData.recents.forEach((recentMatch) => {
      const chatRoom = chatList?.find((chatRoom) => {
        const chatroomData = JSON.parse(chatRoom.chatroom) as ChatRoom;
        chatroomData.userIds.includes(
          recentMatch.internalShareMeta.shareWithUserId
        );
      });
      if (chatRoom) {
        selectedChatRoomList.push(chatRoom.chatroomId);
      }
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShareBottomSheet,
      eventName: 'Internal Share',
      properties: {
        postId: data.id,
        screen: data.screen,
        shareUrl: data.shareUrl,
        chatroomList: selectedChatRoomList,
      },
    });
    mutate({
      contentType: data.type,
      contentUrl: data.shareUrl,
      memeId: data.id,
      type: 'internal',
      chatroomList: selectedChatRoomList,
      flow: data.flow,
    });
    Toast.show({
      type: 'successToast',
      text1: 'Woohoo!',
      text2: 'Meme shared successfully',
    });
    onSubmit();
  };

  return (
    <>
      <View style={styles.contentWrapper}>
        <DMSection
          selectedRooms={selectedData.chatRooms}
          totalCount={chatList.length}
          chatList={
            chatList
              .map((chatroom) => JSON.parse(chatroom.chatroom))
              .splice(0, Math.min(10, chatList.length)) ?? []
          }
          onPressSearch={onSearchOpen}
          onSelect={chatRoomsSelectHandler}
        />
      </View>

      <Show when={hasSelectedContacts}>
        <View style={[styles.buttonWrapper, { bottom: -16 }]}>
          <BaseButton
            label={submitButtonLabel}
            onPress={shareMemeWithSelectedUsers}
          />
        </View>
      </Show>
      <Modal
        transparent
        animationType="fade"
        visible={isLoading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>
    </>
  );
};

export default PeopleSectionGroup;
