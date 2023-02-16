import { forwardRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';

import Backdrop from '../Backdrop';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, Ref } from './types';

const MENU_SNAP_POINTS = ['CONTENT_HEIGHT'];

const BottomMenuSheet = forwardRef<Ref, Props>(({ children }, ref) => {
  const {
    animatedContentHeight,
    animatedHandleHeight,
    animatedSnapPoints,
    handleContentLayout,
  } = useBottomSheetDynamicSnapPoints(MENU_SNAP_POINTS);

  const { bottom } = useSafeAreaInsets();
  const bottomGap = Math.max(bottom, dimensions[8]);

  return (
    <BottomSheetModal
      ref={ref}
      detached
      backdropComponent={Backdrop}
      backgroundStyle={styles.sheetWrapperBackground}
      bottomInset={bottomGap}
      contentHeight={animatedContentHeight}
      handleComponent={null}
      handleHeight={animatedHandleHeight}
      snapPoints={animatedSnapPoints}
      style={styles.sheet}
    >
      <BottomSheetView onLayout={handleContentLayout}>
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  );
});

export default BottomMenuSheet;
