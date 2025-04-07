import { BottomSheet, BottomSheetRef, Show } from '@components';
import {
  SearchMatchesBottomSheet,
  ShareMemeSheetContent,
  ShareWithContactsSheetContent,
} from './components';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { sortChatRoomList, useJoinedCommunitiesQuery } from '@hooks';

import { ChatRoom } from '@types';
import type { Props } from './types';
import { useRealm } from '@realm/react';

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
      onDismiss();
      searchMatchesRef.current?.dismiss();
      if (onSubmit) {
        onSubmit();
      }
    };

    const [chatList, setChatList] = useState<ChatRoom[]>();

    const { data: joinedCommunities } = useJoinedCommunitiesQuery({});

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

    const onPreAddToMyProfile = () => {};
    const onPressInfo = () => {};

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
              ? '50%'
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
              onPreAddToMyProfile={onPreAddToMyProfile}
              onPressInfo={onPressInfo}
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
