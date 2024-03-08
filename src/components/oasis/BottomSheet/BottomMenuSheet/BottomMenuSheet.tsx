import { forwardRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';

import Backdrop from '../Backdrop';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, Ref } from './types';
import { ReduceMotion } from 'react-native-reanimated';
import { useBottomSheetBackHandler } from '@hooks';

const MENU_SNAP_POINTS = ['CONTENT_HEIGHT'];

const BottomMenuSheet = forwardRef<Ref, Props>(
  ({ backdropOpacity, children, autoClose }, ref) => {
    const {
      animatedContentHeight,
      animatedHandleHeight,
      animatedSnapPoints,
      handleContentLayout,
    } = useBottomSheetDynamicSnapPoints(MENU_SNAP_POINTS);

    const { bottom } = useSafeAreaInsets();
    const bottomGap = Math.max(bottom, dimensions[8]);
    const { handleSheetPositionChange } = useBottomSheetBackHandler(ref);

    return (
      <BottomSheetModal
        ref={ref}
        detached
        backgroundStyle={styles.sheetWrapperBackground}
        bottomInset={bottomGap}
        contentHeight={animatedContentHeight}
        handleComponent={null}
        handleHeight={animatedHandleHeight}
        snapPoints={animatedSnapPoints}
        style={styles.sheet}
        animationConfigs={{
          ...ANIMATION_CONFIGS,
          reduceMotion: ReduceMotion.Never,
        }}
        backdropComponent={(props) => (
          <Backdrop {...props} opacity={backdropOpacity} />
        )}
        onChange={autoClose ? handleSheetPositionChange : undefined}
      >
        <BottomSheetView onLayout={handleContentLayout}>
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default BottomMenuSheet;
