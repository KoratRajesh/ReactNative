import { BaseButton, SearchBar, Show, StyledText } from '@components';
import { getMatchAndFriendChatroomsFromSQLite } from '@db';
import { constants, dimensions } from '@foundation';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import {
  ContactListQueryPageItem,
  sortChatRoomList,
  useShareMemeMutation,
  useUserDetailsQuery,
} from '@hooks';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { ChatRoom, DBChatroom } from '@types';
import { debounce } from '@utils';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import SelectablePersonTile from '../SelectablePersonTile';
import styles from './styles';
import type { Props } from './types';

const SearchMatchesBottomSheet = ({ data, onSubmit }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const buttonWrapperStyle = { paddingBottom: dimensions[5] };
  const [searchTerm, setSearchTerm] = useState('');

  const [chatList, setChatList] = useState<ChatRoom[]>();

  const [searchList, setSearchList] = useState<ChatRoom[]>();

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const { mutate, isLoading } = useShareMemeMutation();
  const [selectedChatrooms, setSelectedChatrooms] = useState({
    data: new Map<ContactListQueryPageItem['id'], ChatRoom>(),
  });
  const hasSelectedContacts = selectedChatrooms.data.size > 0;

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

  const db = useSQLiteContext();
  const timeout = useRef<number | null>(null);
  useEffect(() => {
    const getMatchAndFriendChatrooms = async (
      event: DatabaseChangeEvent | null
    ) => {
      if (event == null || event.tableName === 'chatrooms') {
        if (timeout.current) {
          clearTimeout(timeout.current);
        }
        timeout.current = setTimeout(async () => {
          try {
            const dbChatrooms = await getMatchAndFriendChatroomsFromSQLite(db);
            const filterMatchNotExpired = (chatrooms: DBChatroom[]) => {
              return chatrooms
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
                  const isDismissed = chatroom.dismissedUserIds?.includes(
                    userId ?? 0
                  );
                  const hasLastMessage = !!chatroom?.lastMessageDetails;
                  if (msLeft < 0 && !hasLastMessage && isDismissed)
                    return false;
                  const isActive = hasLastMessage || msLeft > 0;
                  return isActive;
                });
            };
            setChatList(sortChatRoomList(filterMatchNotExpired(dbChatrooms)));
          } catch (error) {
            console.error('Error fetching chatrooms:', error);
          }
        }, 100);
      }
    };

    getMatchAndFriendChatrooms(null);
    const removeListener = addDatabaseChangeListener(
      getMatchAndFriendChatrooms
    );
    return () => {
      removeListener.remove();
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    };
  }, [db, userId]);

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
      chatroomList: [...selectedChatrooms.data.keys()].map(String),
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
      <SearchBar
        placeholder="Search"
        onBlur={blurHandler}
        onChangeText={inputChangeHandler}
        onFocus={focusHandler}
      />
      <View style={{ height: '90%' }}>
        <Show
          when={(searchList?.length ?? 0) > 0}
          fallback={
            <StyledText style={{ textAlign: 'center' }}>
              No matches found with that name😔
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
                No matches found with that name😔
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>
    </View>
  );
};

export default SearchMatchesBottomSheet;
