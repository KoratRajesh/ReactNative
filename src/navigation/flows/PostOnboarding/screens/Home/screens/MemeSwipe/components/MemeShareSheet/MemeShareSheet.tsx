import { forwardRef, useMemo, useRef } from 'react';

import {
  SearchMatchesBottomSheet,
  ShareMemeSheetContent,
  ShareWithContactsSheetContent,
} from './components';
import { BottomSheet, BottomSheetRef, Show } from '@components';

import type { Props } from './types';
import { useChatListQuery } from '@hooks';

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

    const { data: list = [] } = useChatListQuery({
      chatListType: 'matchesAndOutreach',
      chatRoomType: 'both',
    });
    const { data: friendsList = [] } = useChatListQuery({
      chatListType: 'friends',
      chatRoomType: 'both',
    });
    const combinedList = useMemo(() => {
      const matches = [...new Set([...list, ...friendsList])];
      const filteredObjects = matches.filter(
        (a) => !a.isClosed && a.invisibleToUserIds?.length === 0
      );
      return filteredObjects;
    }, [list, friendsList]);

    return (
      <>
        <BottomSheet
          ref={ref}
          backdropOpacity={data?.screen == 'relate' ? 0.2 : 0.8}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="MemeShareSheet"
          snapPoints={[
            (combinedList?.length ?? 0) === 0
              ? '25'
              : (combinedList?.length ?? 0) < 4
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
