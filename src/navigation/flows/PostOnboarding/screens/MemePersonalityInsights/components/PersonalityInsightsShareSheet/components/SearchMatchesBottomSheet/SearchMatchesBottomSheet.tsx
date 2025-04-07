import { useEffect, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SelectablePersonTile from '../SelectablePersonTile';
import {
  BackWithShaftIcon,
  BaseButton,
  SearchBar,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';

import {
  // ContactListQueryPageItem,
  sortChatRoomList,
  useShareMemeMutation,
  useUserDetailsQuery,
} from '@hooks';

import { debounce } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';

import { ChatRoom } from '@types';

import Toast from 'react-native-toast-message';
import { useRealm } from '@realm/react';

const SearchMatchesBottomSheet = ({
  data,
  onSubmit,
  onBack,
  selectedChatrooms,
  setSelectedChatrooms,
}: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const buttonWrapperStyle = { paddingBottom: dimensions[5] };
  const [searchTerm, setSearchTerm] = useState('');

  const [chatList, setChatList] = useState<ChatRoom[]>();

  const [searchList, setSearchList] = useState<ChatRoom[]>();

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const { mutate } = useShareMemeMutation();
  // const [selectedChatrooms, setSelectedChatrooms] = useState({
  //   data: new Map<ContactListQueryPageItem['id'], ChatRoom>(),
  // });
  const hasSelectedContacts = selectedChatrooms.data.size > 0;

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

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

  const debouncedSetSearchTerm = debounce(
    'setContactsSearchTerm',
    setSearchTerm
  );

  useEffect(() => {
    if (searchTerm === '') {
      setSearchList(chatList);
      return;
    }
    if (!chatList) return;
    const itemList = [] as ChatRoom[];
    for (let i = 0; i < chatList.length; i += 1) {
      const item = chatList[i];

      const otherUserData = item.userList.find(
        (user) => user.userId !== userId
      );
      if (!otherUserData) {
        continue;
      } else {
        if (
          otherUserData.firstName
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        ) {
          itemList.push(item);
        }
      }
    }
    setSearchList(itemList);
  }, [chatList, searchTerm, userId]);

  const inputChangeHandler = (text: string) => {
    if (text.length === 0) {
      setSearchTerm('');
    }
    debouncedSetSearchTerm(text);
  };

  const submitButtonLabel = `Send (${selectedChatrooms.data.size})`;
  const shareMemeWithContacts = () => {
    mutate({
      contentType: data.type,
      contentUrl: data.shareUrl,
      memeId: data.id,
      type: 'internal',
      chatroomList: [...selectedChatrooms.data.keys()],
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
    <View
      style={[
        styles.wrapper,
        wrapperStyle,
        hasSelectedContacts ? styles.selectedContactsWrapper : null,
      ]}
    >
      <View style={styles.backWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          onPress={onBack}
        />
        <StyledText style={styles.titleText} variant="h4">
          Schmooze DMs
        </StyledText>
      </View>
      <SearchBar
        placeholder="Search"
        onBlur={blurHandler}
        onChangeText={inputChangeHandler}
        onFocus={focusHandler}
      />
      <View style={{ height: '80%' }}>
        <Show
          when={(searchList?.length ?? 0) > 0}
          fallback={
            <StyledText style={{ textAlign: 'center' }}>
              No Contacts found with that name😔
            </StyledText>
          }
        >
          <FlatList
            contentContainerStyle={styles.listWrapper}
            data={searchList}
            initialNumToRender={searchList?.length}
            keyExtractor={(item) => item.chatRoomId}
            keyboardShouldPersistTaps={'handled'}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <StyledText style={{ textAlign: 'center' }}>
                No Contacts found with that name😔
              </StyledText>
            }
            renderItem={({ item }) => {
              if (!item) {
                return null;
              }

              const chatroomData = item.userList;

              const otherUser = chatroomData.find(
                (item) => item.userId !== userId
              );

              const toggleSelection = () => {
                if (selectedChatrooms.data.has(item.chatRoomId)) {
                  setSelectedChatrooms(({ data }) => {
                    data.delete(item.chatRoomId);
                    return { data };
                  });
                } else {
                  blurHandler();
                  setSelectedChatrooms(({ data }) => {
                    data.set(item.chatRoomId, item);
                    return { data };
                  });
                }
              };
              const isSelected = selectedChatrooms.data.has(item.chatRoomId);
              return (
                <SelectablePersonTile
                  imageUrl={otherUser?.profilePicUrl}
                  isSelected={isSelected}
                  listType="vertical"
                  name={otherUser?.firstName ?? ''}
                  onPress={toggleSelection}
                />
              );
            }}
            onScroll={() => {
              Keyboard.dismiss();
            }}
            //   onEndReached={() => fetchNextPage()}
            //   onEndReachedThreshold={0.1}
          />
        </Show>
      </View>
      <Show when={hasSelectedContacts}>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <BaseButton
            label={submitButtonLabel}
            onPress={shareMemeWithContacts}
          />
        </View>
      </Show>
    </View>
  );
};

export default SearchMatchesBottomSheet;
