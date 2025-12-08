import { BottomSheet, BottomSheetRef, Show } from '@components';
import {
  sortChatRoomList,
  useJoinedCommunitiesQuery,
  useUserDetailsQuery,
} from '@hooks';
import { forwardRef, useEffect, useRef, useState } from 'react';
import {
  SearchMatchesBottomSheet,
  ShareMemeSheetContent,
  ShareWithContactsSheetContent,
} from './components';

import { getMatchAndFriendChatroomsFromSQLite } from '@db';
import { constants } from '@foundation';
import { ChatRoom, DBChatroom } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import type { Props } from './types';

const MemeShareSheet = forwardRef<BottomSheetRef, Props>(
  ({ data, onDismiss, onSubmit }, ref) => {
    const dismissHandler = () => {
      onDismiss();
    };

    const contactSheetRef = useRef<BottomSheetRef>(null);
    const showContactSheet = () => contactSheetRef.current?.present();

    const searchMatchesRef = useRef<BottomSheetRef>(null);

    const showMatchesSearch = () => {
      searchMatchesRef.current?.present();
    };

    const closeAllSheets = () => {
      searchMatchesRef.current?.dismiss();
      setTimeout(() => {
        onDismiss();
        if (onSubmit) {
          onSubmit();
        }
      }, 600);
    };

    const [chatList, setChatList] = useState<ChatRoom[]>();

    const { data: joinedCommunities } = useJoinedCommunitiesQuery({});

    const db = useSQLiteContext();
    const { data: userId } = useUserDetailsQuery({
      select: (data) => data.userId,
      notifyOnChangeProps: ['data'],
    });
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
              const dbChatrooms = await getMatchAndFriendChatroomsFromSQLite(
                db
              );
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

    return (
      <>
        <BottomSheet
          ref={ref}
          backdropOpacity={data?.screen == 'relate' ? 0.2 : 0.8}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="MemeShareSheet"
          snapPoints={[
            (chatList?.length ?? 0) === 0 &&
            (Object.keys(joinedCommunities ?? {}).length ?? 0) === 0
              ? '25'
              : (chatList?.length ?? 0) < 4
              ? '70%'
              : '90%',
          ]}
          onDismiss={dismissHandler}
        >
          <Show when={!!data}>
            <ShareMemeSheetContent
              data={data!}
              onContactsOpen={showContactSheet}
              onSearchOpen={showMatchesSearch}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
        <BottomSheet
          ref={contactSheetRef}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="MemeShareContactSheet"
          snapPoints={['90%']}
        >
          <Show when={!!data}>
            <ShareWithContactsSheetContent
              data={data!}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
        <BottomSheet
          ref={searchMatchesRef}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="SearchMatchesBottomSheet"
          snapPoints={['90%']}
        >
          <Show when={!!data}>
            <SearchMatchesBottomSheet data={data!} onSubmit={closeAllSheets} />
          </Show>
        </BottomSheet>
      </>
    );
  }
);

export default MemeShareSheet;
