import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import type { Props, Ref } from './types';

import { dimensions } from '@foundation';
import { useBottomSheetBackHandler } from '@hooks';
import { ModalQueueManager as UIQueueManager } from '@managers/ModalQueueManager';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Show from '../../Show';
import Backdrop from '../Backdrop';
import styles from './styles';
const BOTTOM_SHEET_SNAP_POINTS = ['CONTENT_HEIGHT'];
const animationConfig = {
  ...ANIMATION_CONFIGS,
  reduceMotion: ReduceMotion.Never,
};

const BottomSheet = forwardRef<Ref, Props>(
  (
    {
      backdropOpacity,
      children,
      snapPoints,
      pressBehaviour = 'close',
      disableBottomPadding = false,
      paddingBottom = dimensions[8],
      autoClose = true,
      onDismiss,
      ...props
    },
    ref
  ) => {
    const {
      animatedHandleHeight,
      animatedSnapPoints,
      animatedContentHeight,
      handleContentLayout,
    } = useBottomSheetDynamicSnapPoints(snapPoints ?? BOTTOM_SHEET_SNAP_POINTS);

    const { bottom } = useSafeAreaInsets();
    const bottomSheetContentStyle = {
      paddingBottom: disableBottomPadding ? 0 : Math.max(bottom, paddingBottom),
      flex: 1,
    };

    const animatedProps = snapPoints
      ? null
      : {
          contentHeight: animatedContentHeight,
          handleHeight: animatedHandleHeight,
        };

    // Generate unique ID for this sheet instance
    const sheetId = useRef(
      `sheet-${Math.random().toString(36).substr(2, 9)}`
    ).current;
    const innerSheetRef = useRef<BottomSheetModal>(null);

    // Wrap present to use queue
    const present = useCallback(() => {
      UIQueueManager.requestPresent(sheetId, () => {
        innerSheetRef.current?.present();
      });
    }, [sheetId]);

    // Wrap dismiss to notify queue
    const dismiss = useCallback(() => {
      innerSheetRef.current?.dismiss();
      UIQueueManager.notifyDismiss(sheetId);
      onDismiss?.();
    }, [sheetId, onDismiss]);

    // Handle sheet position changes (for auto-close)
    const { handleSheetPositionChange } =
      useBottomSheetBackHandler(innerSheetRef);

    const handleChange = useCallback(
      (index: number) => {
        if (autoClose) {
          handleSheetPositionChange(index);
        }
        // If sheet is dismissed (index -1), notify queue
        if (index === -1) {
          UIQueueManager.notifyDismiss(sheetId);
          onDismiss?.();
        }
      },
      [autoClose, handleSheetPositionChange, sheetId, onDismiss]
    );

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        UIQueueManager.notifyDismiss(sheetId);
      };
    }, [sheetId]);

    // Expose custom ref with queued methods
    useImperativeHandle(
      ref,
      () => ({
        present,
        dismiss,
        // Pass through other gorhom/bottom-sheet methods
        snapToIndex: (index: number) =>
          innerSheetRef.current?.snapToIndex(index),
        snapToPosition: (position: string | number) =>
          innerSheetRef.current?.snapToPosition(position),
        expand: () => innerSheetRef.current?.expand(),
        collapse: () => innerSheetRef.current?.collapse(),
        close: () => dismiss(),
        forceClose: () => innerSheetRef.current?.forceClose(),
      }),
      [present, dismiss]
    );

    // Only render the basic components when snap points are provided.
    return (
      <BottomSheetModal
        ref={innerSheetRef}
        animationConfigs={animationConfig}
        handleIndicatorStyle={styles.handle}
        keyboardBlurBehavior="restore"
        snapPoints={snapPoints ?? animatedSnapPoints}
        style={snapPoints ? null : bottomSheetContentStyle}
        backdropComponent={(props) => (
          <Backdrop
            {...props}
            opacity={backdropOpacity}
            pressBehaviour={pressBehaviour}
          />
        )}
        onChange={handleChange}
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

export default React.memo(BottomSheet);
