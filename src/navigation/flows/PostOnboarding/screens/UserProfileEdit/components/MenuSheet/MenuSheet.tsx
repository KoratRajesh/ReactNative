import { forwardRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const MENU_SNAP_POINTS = ['CONTENT_HEIGHT'];

const MenuSheet = forwardRef<BottomSheetModal, Props>(({ children }, ref) => {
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

const Backdrop = (props: BottomSheetBackdropProps) => {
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

export default MenuSheet;
