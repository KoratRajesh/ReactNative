import { RefObject, useCallback, useRef } from 'react';
import { BackHandler, NativeEventSubscription } from 'react-native';
import { BottomSheetModalProps } from '@gorhom/bottom-sheet';

import type { BottomMenuSheetRef, BottomSheetRef } from '@components';

/**
 * hook that dismisses the bottom sheet on the hardware back button press if it is visible
 * @param ref ref to the bottom sheet which is going to be closed/dismissed on the back press
 */
const useBottomSheetBackHandler = (
  ref: RefObject<BottomSheetRef | BottomMenuSheetRef | null>
) => {
  const backHandlerSubscriptionRef = useRef<NativeEventSubscription | null>(
    null
  );

  const handleSheetPositionChange = useCallback<
    NonNullable<BottomSheetModalProps['onChange']>
  >(
    (index) => {
      const isBottomSheetVisible = index >= 0;
      if (isBottomSheetVisible && !backHandlerSubscriptionRef.current) {
        // setup the back handler if the bottom sheet is right in front of the user
        backHandlerSubscriptionRef.current = BackHandler.addEventListener(
          'hardwareBackPress',
          () => {
            ref.current?.dismiss();
            return true;
          }
        );
      } else if (!isBottomSheetVisible) {
        backHandlerSubscriptionRef.current?.remove();
        backHandlerSubscriptionRef.current = null;
      }
    },
    [ref]
  );

  return handleSheetPositionChange;
};
export default useBottomSheetBackHandler;
