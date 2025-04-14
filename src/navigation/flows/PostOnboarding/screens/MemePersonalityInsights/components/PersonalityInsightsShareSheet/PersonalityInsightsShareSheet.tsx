import { BottomSheet, BottomSheetRef, Show } from '@components';
import { SearchMatchesBottomSheet, ShareImageSheetContent } from './components';
import { forwardRef, useRef, useState } from 'react';

import { ChatRoom } from '@types';
import { Props } from './types';

// import { useRealm } from '@realm/react';

// import { sortChatRoomList, useJoinedCommunitiesQuery } from '@hooks';

const PersonalityInsightsShareSheet = forwardRef<BottomSheetRef, Props>(
  ({ data, onDismiss, onSubmit }, ref) => {
    const [selectedChatrooms, setSelectedChatrooms] = useState({
      data: new Map<string, ChatRoom>(),
    });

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

    const closeSearchSheet = () => {
      searchMatchesRef.current?.dismiss();
    };
    // const [chatList, setChatList] = useState<ChatRoom[]>();

    // const { data: joinedCommunities } = useJoinedCommunitiesQuery({});

    // const realm = useRealm();

    // useEffect(() => {
    //   const messageObject = realm.objects('Chatroom');
    //   const filteredObjects = messageObject.filtered(
    //     'type IN $0  AND isArchived != true AND isDeleted != true',
    //     ['MATCH', 'FRIEND']
    //   );

    //   setChatList(
    //     sortChatRoomList(
    //       (
    //         filteredObjects.map((m) =>
    //           JSON.parse(m.chatroom as string)
    //         ) as ChatRoom[]
    //       ).filter((c) => c.invisibleToUserIds?.length === 0)
    //     )
    //   );
    //   filteredObjects.addListener((collection) => {
    //     setChatList(
    //       sortChatRoomList(
    //         (
    //           collection.map((m) =>
    //             JSON.parse(m.chatroom as string)
    //           ) as ChatRoom[]
    //         ).filter((c) => c.invisibleToUserIds?.length === 0)
    //       )
    //     );
    //   });
    //   return () => {
    //     filteredObjects.removeAllListeners();
    //   };
    // }, [realm]);

    return (
      <>
        <BottomSheet
          ref={ref}
          name="MemeShareSheet"
          // snapPoints={[
          //   (chatList?.length ?? 0) === 0 &&
          //   (Object.keys(joinedCommunities ?? {}).length ?? 0) === 0
          //     ? '25'
          //     : (chatList?.length ?? 0) < 4
          //     ? '70%'
          //     : '90%',
          // ]}
          onDismiss={dismissHandler}
        >
          <Show when={!!data}>
            <ShareImageSheetContent
              data={data!}
              selectedChatrooms={selectedChatrooms}
              setSelectedChatrooms={setSelectedChatrooms}
              onContactsOpen={showContactSheet}
              onSearchOpen={showMatchesSearch}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
        {/* <BottomSheet
          ref={contactSheetRef}
          name="MemeShareContactSheet"
          snapPoints={['90%']}
        >
          <Show when={!!data}>
            <ShareWithContactsSheetContent
              data={data!}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet> */}
        <BottomSheet ref={searchMatchesRef} name="SearchMatchesBottomSheet">
          <Show when={!!data}>
            <SearchMatchesBottomSheet
              data={data!}
              selectedChatrooms={selectedChatrooms}
              setSelectedChatrooms={setSelectedChatrooms}
              onBack={closeSearchSheet}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
      </>
    );
  }
);

export default PersonalityInsightsShareSheet;
