import { useEffect, useReducer, useRef, useState } from 'react';
import { Modal, View } from 'react-native';

import DMSection from '../DMSection';

import { BaseButton, Show } from '@components';

import {
  ContactListQueryPageItem,
  RecentlySharedUser,
  SHAREABLE_PLATFORM_LIST,
  sortChatRoomList,
  useShareMemeMutation,
} from '@hooks';

import reducer from './reducer';

import styles from './styles';

import type { Props } from './types';
import type { ChatRoom } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';

import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';

import Toast from 'react-native-toast-message';

import { useRealm } from '@realm/react';

const PeopleSectionGroup = ({ data, onSubmit, onSearchOpen }: Props) => {
  const [chatList, setChatList] = useState<ChatRoom[]>([]);

  const realm = useRealm();
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0  AND isArchived != true AND isDeleted != true',
      ['MATCH', 'FRIEND']
    );

    setChatList(
      sortChatRoomList(
        (
          filteredObjects.map((m) =>
            JSON.parse(m.chatroom as string)
          ) as ChatRoom[]
        ).filter((c) => c.invisibleToUserIds?.length === 0)
      )
    );
    filteredObjects.addListener((collection) => {
      setChatList(
        sortChatRoomList(
          (
            collection.map((m) =>
              JSON.parse(m.chatroom as string)
            ) as ChatRoom[]
          ).filter((c) => c.invisibleToUserIds?.length === 0)
        )
      );
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [realm]);

  const [selectedData, setSelectedData] = useReducer(reducer, {
    recents: new Map<number, RecentlySharedUser>(),
    contacts: new Map<
      ContactListQueryPageItem['id'],
      ContactListQueryPageItem
    >(),
    chatRooms: new Map<ChatRoom['chatRoomId'], ChatRoom>(),
  });

  const chatRoomsSelectHandler = (item: ChatRoom) => {
    console.log('item selected', item);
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
        const chatroomData = chatRoom;
        chatroomData.userIds.includes(
          recentMatch.internalShareMeta.shareWithUserId
        );
      });
      if (chatRoom) {
        selectedChatRoomList.push(chatRoom.chatRoomId);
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
          chatList={chatList.slice(0, Math.min(10, chatList.length))}
          selectedRooms={selectedData.chatRooms}
          totalCount={chatList.length}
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
