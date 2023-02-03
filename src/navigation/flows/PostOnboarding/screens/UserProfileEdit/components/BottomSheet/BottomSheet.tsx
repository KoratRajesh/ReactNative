import { forwardRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';

import { Show } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const BOTTOM_SHEET_SNAP_POINTS = ['CONTENT_HEIGHT'];

const BottomSheet = forwardRef<BottomSheetModal, Props>(
  ({ children, snapPoints, ...props }, ref) => {
    const {
      animatedHandleHeight,
      animatedSnapPoints,
      animatedContentHeight,
      handleContentLayout,
    } = useBottomSheetDynamicSnapPoints(snapPoints ?? BOTTOM_SHEET_SNAP_POINTS);

    const { bottom } = useSafeAreaInsets();
    const bottomSheetContentStyle = {
      paddingBottom: Math.max(bottom, dimensions[8]),
      flex: 1,
    };

    const animatedProps = snapPoints
      ? null
      : {
          contentHeight: animatedContentHeight,
          handleHeight: animatedHandleHeight,
        };

    // Only render the basic components when snap points are provided.
    return (
      <BottomSheetModal
        ref={ref}
        backdropComponent={BottomSheetBackdropConfigured}
        handleIndicatorStyle={styles.handle}
        keyboardBlurBehavior="restore"
        snapPoints={snapPoints ?? animatedSnapPoints}
        style={snapPoints ? null : bottomSheetContentStyle}
        {...props}
        {...animatedProps}
      >
        <Show fallback={children} when={!snapPoints}>
          <BottomSheetView
            style={bottomSheetContentStyle}
            onLayout={handleContentLayout}
          >
            {children}
          </BottomSheetView>
        </Show>
      </BottomSheetModal>
    );
  }
);

const BottomSheetBackdropConfigured = (props: BottomSheetBackdropProps) => {
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.6}
      style={styles.backdrop}
    />
  );
};

export default BottomSheet;
