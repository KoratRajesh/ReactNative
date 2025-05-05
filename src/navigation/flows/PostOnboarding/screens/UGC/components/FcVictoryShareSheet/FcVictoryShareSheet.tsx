import { BottomSheet, BottomSheetRef, Show } from '@components';
import { SearchMatchesBottomSheet, ShareImageSheetContent } from './components';
import { forwardRef, useRef, useState } from 'react';
import { ChatRoom } from '@types';
import { Props } from './types';

const FcVictoryShareSheet = forwardRef<BottomSheetRef, Props>(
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
      searchMatchesRef.current?.dismiss();
      if (onSubmit) {
        onSubmit();
      }
      setTimeout(() => {
        onDismiss();
      }, 700);
    };

    const closeSearchSheet = () => {
      searchMatchesRef.current?.dismiss();
    };

    return (
      <>
        <BottomSheet
          ref={ref}
          name="FcVictoryShareSheet"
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
        <BottomSheet
          ref={searchMatchesRef}
          keyboardBehavior="extend"
          name="SearchMatchesBottomSheet"
          snapPoints={['90%']}
        >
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

export default FcVictoryShareSheet;
