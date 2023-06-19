import { useReducer } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ContactsPermissionCard from '../ContactsPermissionCard';
import ContactsSection from '../ContactsSection';
import DMSection from '../DMSection';
import RecentlySharedUsersSection from '../RecentlySharedUsersSection';
import { Button, Show } from '@components';

import {
  ContactListQueryPageItem,
  RecentlySharedUser,
  SHAREABLE_PLATFORM_LIST,
  useChatListQuery,
  useShareMemeMutation,
} from '@hooks';
import { useContactsPermission } from '../../../../hooks';

import reducer from './reducer';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { ChatRoom } from '@types';

const PeopleSectionGroup = ({ data, onContactsOpen, onSubmit }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  const { data: chatRooms } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });

  const isDMSectionVisible = !!chatRooms && chatRooms.length > 0;
  const { permissionStatus } = useContactsPermission();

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
  const contactsSelectHandler = (item: ContactListQueryPageItem) => {
    setSelectedData({ item, type: 'contacts' });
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

  const { mutate } = useShareMemeMutation();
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
        <Show
          when={!isDMSectionVisible}
          fallback={
            <DMSection
              chatList={chatRooms ?? []}
              selectedRooms={selectedData.chatRooms}
              onSelect={chatRoomsSelectHandler}
            >
              <ContactsPermissionCard onSharePress={onContactsOpen} />
            </DMSection>
          }
        >
          <Show
            when={permissionStatus !== 'GRANTED'}
            fallback={
              <ContactsSection
                selectedContacts={selectedData.contacts}
                onSearch={onContactsOpen}
                onSelect={contactsSelectHandler}
              />
            }
          >
            <ContactsPermissionCard onSharePress={onContactsOpen} />
          </Show>
        </Show>
      </View>

      <Show when={hasSelectedContacts}>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <Button
            colorScheme="purple"
            label={submitButtonLabel}
            variant="primary"
            onPress={shareMemeWithSelectedUsers}
          />
        </View>
      </Show>
    </>
  );
};

export default PeopleSectionGroup;
