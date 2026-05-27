import { AnalyticsManager, EventEnum } from '@managers';
import { PrimaryButton, Show, StyledText } from '@components';
import {
  Community,
  ContactListQueryPageItem,
  RecentlySharedUser,
  SHAREABLE_PLATFORM_LIST,
  sortChatRoomList,
  // useGetCommunityInfo,
  // useJoinedCommunitiesQuery,
  useShareMemeMutation,
  useShareMemeToCommunityMutation,
  useUserDetailsQuery,
} from '@hooks';
import { Modal, Pressable, View } from 'react-native';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';

import AnimatedLottieView from 'lottie-react-native';
import type { ChatRoom } from '@types';
// import CommunitySection from '../CommunitySection';
import DMSection from '../DMSection';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
import reducer from './reducer';
import styles from './styles';
import { useRealm } from '@realm/react';
import { colors, constants } from '@foundation';
import {
  MemeShareCaptionRecipient,
  PostOnboardingNavigationProp,
} from '@navigation/flows/PostOnboarding/types';

const PeopleSectionGroup = ({
  data,
  onSubmit,
  onSearchOpen,
  onHasSelectedContactsChange,
}: Props) => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const [chatList, setChatList] = useState<ChatRoom[]>([]);

  // const { data: availableCommunities } = useJoinedCommunitiesQuery({});
  // const { data: communities } = useGetCommunityInfo({
  //   communityIdentifiers: availableCommunities
  //     ? Object.keys(availableCommunities)
  //     : [],
  // });

  // const { data: verificationState } = useUserDetailsQuery({
  //   select: (data) => data.verificationState,
  // });

  const { mutate: shareMemeToCommunity } = useShareMemeToCommunityMutation();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const realm = useRealm();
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

  useEffect(() => {
    onHasSelectedContactsChange(hasSelectedContacts);
  }, [hasSelectedContacts, onHasSelectedContactsChange]);

  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const { mutate, isLoading } = useShareMemeMutation();
  const shareMemeWithCaption = useCallback(() => {
    const recipientsList: MemeShareCaptionRecipient[] = [];
    selectedData.chatRooms.forEach((r) => {
      const otherUser = r.userList.find((user) => user.userId !== userId);
      recipientsList.push({
        type: 'chatRoom',
        id: r.chatRoomId,
        name: otherUser?.firstName || '',
      });
    });
    selectedData.contacts.forEach((c) => {
      recipientsList.push({
        type: 'contact',
        id: String(c.id),
        name: c.name || '',
        phoneNo: c.phoneNumbers?.[0]?.number || '',
      });
    });
    selectedData.communities.forEach((c) => {
      recipientsList.push({
        type: 'community',
        id: c.chatroomId,
        name: c.title || '',
        chatroomIdentifier: c.chatroomIdentifier,
      });
    });
    onSubmit();
    navigation.navigate('MemeShareCaption', {
      meme: {
        id: data.id,
        shareUrl: data.shareUrl,
        type: data.type,
        flow: data.flow,
        screen: data.screen,
        shareThumbnailUrl: data.shareThumbnailUrl,
      },
      recipients: recipientsList,
      onSubmit: () => {},
    });
  }, [
    data.flow,
    data.id,
    data.screen,
    data.shareUrl,
    data.shareThumbnailUrl,
    data.type,
    navigation,
    onSubmit,
    selectedData.chatRooms,
    selectedData.communities,
    selectedData.contacts,
    userId,
  ]);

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
    if (selectedChatRoomList.length > 0) {
      mutate({
        contentType: data.type,
        contentUrl: data.shareUrl,
        memeId: data.id,
        type: 'internal',
        chatroomList: selectedChatRoomList,
        flow: data.flow,
      });
    }
    if (selectedData.communities.size > 0) {
      shareMemeToCommunity({
        communities: Array.from(selectedData.communities.values()).map(
          (community) => ({
            community_identifier: community.chatroomIdentifier,
            chatroom_id: community.chatroomId,
          })
        ),
        postId: data.id,
      });
    }
    if (data.screen === 'Message Preview') {
      Toast.show({
        type: 'successToast',
        text1: 'Meme shared successfully!',
      });
    } else {
      Toast.show({
        type: 'successToast',
        text1: 'Woohoo!',
        text2: 'Meme shared successfully!',
      });
    }
    onSubmit();
  };

  // const communitiesSelectHandler = (item: Community) => {
  //   setSelectedData({ item, type: 'communities' });
  // };

  return (
    <>
      {/* <View style={styles.contentWrapper}> */}
      {/* {data.flow !== 'ugc' && verificationState === 'VERIFIED' && (
        <CommunitySection
          communities={communities ?? []}
          selectedRooms={selectedData.communities}
          onSelect={communitiesSelectHandler}
        />
      )} */}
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
          <PrimaryButton
            label={submitButtonLabel}
            onPress={shareMemeWithSelectedUsers}
          />
          <Pressable
            style={styles.sendWithCaptionButton}
            onPress={shareMemeWithCaption}
          >
            <StyledText style={{ color: colors.primary.yaleBlue }}>
              Send with caption
            </StyledText>
          </Pressable>
        </View>
      </Show>
      <Modal
        statusBarTranslucent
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
