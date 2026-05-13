import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import type { Props, Ref } from './types';

import Backdrop from '../Backdrop';
import { ReduceMotion } from 'react-native-reanimated';
import Show from '../../Show';
import { dimensions } from '@foundation';
import React, { memo, useImperativeHandle, useRef } from 'react';
import styles from './styles';
import { useBottomSheetBackHandler } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const animationConfig = {
  ...ANIMATION_CONFIGS,
  reduceMotion: ReduceMotion.Never,
};

// React 19 ref-as-prop pattern: avoids the memo(forwardRef(...)) combination
// that breaks ref forwarding in React 19 + New Architecture (RN 0.83+).
const BottomSheet = memo(
  ({
    ref,
    backdropOpacity,
    children,
    snapPoints,
    pressBehaviour = 'close',
    disableBottomPadding = false,
    paddingBottom = dimensions[8],
    autoClose = true,
    elevation,
    ...props
  }: Props & { ref?: React.Ref<Ref> }) => {
    const internalRef = useRef<Ref>(null);
    const { bottom } = useSafeAreaInsets();
    const { handleSheetPositionChange } =
      useBottomSheetBackHandler(internalRef);
    const bottomSheetContentStyle = {
      paddingBottom: disableBottomPadding ? 0 : Math.max(bottom, paddingBottom),
      flex: 1,
    };

    useImperativeHandle(ref, () => ({
      ...internalRef.current!,
      dismiss: () => {
        setTimeout(() => internalRef.current?.dismiss(), 200);
      },
    }));

    return (
      <BottomSheetModal
        ref={internalRef}
        animationConfigs={animationConfig}
        enableDynamicSizing={!snapPoints}
        handleIndicatorStyle={styles.handle}
        keyboardBlurBehavior="restore"
        snapPoints={snapPoints}
        style={snapPoints ? null : bottomSheetContentStyle}
        backdropComponent={(props) => (
          <Backdrop
            {...props}
            opacity={backdropOpacity}
            pressBehaviour={pressBehaviour}
          />
        )}
        containerStyle={
          elevation != null ? { elevation, zIndex: elevation } : undefined
        }
        onChange={autoClose ? handleSheetPositionChange : undefined}
        {...props}
      >
        <Show fallback={children} when={!snapPoints}>
          <BottomSheetView style={bottomSheetContentStyle}>
            {children}
          </BottomSheetView>
        </Show>
      </BottomSheetModal>
    );
  }
);

export default BottomSheet;
