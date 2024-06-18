import { forwardRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  ANIMATION_CONFIGS,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';

import Backdrop from '../Backdrop';

import Show from '../../Show';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, Ref } from './types';
import { useBottomSheetBackHandler } from '@hooks';
import { ReduceMotion } from 'react-native-reanimated';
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
      paddingBottom = dimensions[8],
      autoClose = true,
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
    const { handleSheetPositionChange } = useBottomSheetBackHandler(ref);
    const bottomSheetContentStyle = {
      paddingBottom: Math.max(bottom, paddingBottom),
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
        onChange={autoClose ? handleSheetPositionChange : undefined}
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

export default BottomSheet;
