import { useReducer, useRef } from 'react';
import { Modal, View } from 'react-native';

import ContactsPermissionCard from '../ContactsPermissionCard';
import DMSection from '../DMSection';
import RecentlySharedUsersSection from '../RecentlySharedUsersSection';
import { BaseButton, Show } from '@components';

import {
  ContactListQueryPageItem,
  RecentlySharedUser,
  SHAREABLE_PLATFORM_LIST,
  useChatListQuery,
  useShareMemeMutation,
} from '@hooks';

import reducer from './reducer';

import styles from './styles';

import type { Props } from './types';
import type { ChatRoom } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';

const PeopleSectionGroup = ({ data, onContactsOpen, onSubmit }: Props) => {
  const { data: chatRooms } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });
  const [selectedData, setSelectedData] = useReducer(reducer, {
    recents: new Map<number, RecentlySharedUser>(),
    contacts: new Map<
      ContactListQueryPageItem['id'],
      ContactListQueryPageItem
    >(),
    chatRooms: new Map<ChatRoom['chatRoomId'], ChatRoom>(),
  });
  const recentsSelectHandler = (item: RecentlySharedUser) => {
    setSelectedData({ item, type: 'recents' });
  };

  const chatRoomsSelectHandler = (item: ChatRoom) => {
    setSelectedData({ item, type: 'chatRooms' });
  };

  const selectedUsersCount =
    selectedData.chatRooms.size +
    selectedData.contacts.size +
    selectedData.recents.size;
  const hasSelectedContacts = selectedUsersCount > 0;
  const submitButtonLabel = `Send separately (${selectedUsersCount})`;

  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const { mutate, isLoading } = useShareMemeMutation({
    onMutate: () => {
      console.log('hey therererer');
      setTimeout(() => {
        console.log('time pass');
      }, 300);
    },
  });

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
          contactNo: contact.phoneNumbers?.[0].digits ?? '',
        });
      } else {
        selectedContactWithoutNameList.push(
          contact.phoneNumbers?.[0].digits ?? ''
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
      });
    }

    const selectedChatRoomList: string[] = [];
    selectedData.chatRooms.forEach((chatRoom) => {
      selectedChatRoomList.push(chatRoom.chatRoomId);
    });
    selectedData.recents.forEach((recentMatch) => {
      const chatRoom = chatRooms?.find((chatRoom) =>
        chatRoom.userIds.includes(recentMatch.internalShareMeta.shareWithUserId)
      );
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
    });

    onSubmit();
  };

  return (
    <>
      <View style={styles.contentWrapper}>
        <View style={styles.recentsSectionWrapper}>
          <RecentlySharedUsersSection
            selectedUsers={selectedData.recents}
            onSelect={recentsSelectHandler}
          />
        </View>
        <DMSection
          chatList={chatRooms ?? []}
          selectedRooms={selectedData.chatRooms}
          onSelect={chatRoomsSelectHandler}
        >
          <ContactsPermissionCard onSharePress={onContactsOpen} />
        </DMSection>
      </View>

      <Show when={hasSelectedContacts}>
        <View style={[styles.buttonWrapper, { bottom: 15 }]}>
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
