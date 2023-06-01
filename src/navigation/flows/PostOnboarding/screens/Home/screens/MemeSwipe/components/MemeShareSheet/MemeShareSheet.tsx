import { forwardRef, useRef } from 'react';

import {
  ShareMemeSheetContent,
  ShareWithContactsSheetContent,
} from './components';
import { BottomSheet, BottomSheetRef, Show } from '@components';

import type { Props } from './types';

const SNAP_POINTS = ['90%'];

const MemeShareSheet = forwardRef<BottomSheetRef, Props>(
  ({ data, onDismiss }, ref) => {
    const dismissHandler = () => {
      onDismiss();
    };

    const contactSheetRef = useRef<BottomSheetRef>(null);
    const showContactSheet = () => contactSheetRef.current?.present();

    const closeAllSheets = () => {
      onDismiss();
      contactSheetRef.current?.dismiss();
    };

    return (
      <>
        <BottomSheet
          ref={ref}
          backdropOpacity={0.8}
          name="MemeShareSheet"
          snapPoints={SNAP_POINTS}
          onDismiss={dismissHandler}
        >
          <Show when={!!data}>
            <ShareMemeSheetContent
              data={data!}
              onContactsOpen={showContactSheet}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
        <BottomSheet
          ref={contactSheetRef}
          name="MemeShareContactSheet"
          snapPoints={SNAP_POINTS}
        >
          <Show when={!!data}>
            <ShareWithContactsSheetContent
              data={data!}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
      </>
    );
  }
);

export default MemeShareSheet;
