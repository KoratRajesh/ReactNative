import {
  ANIMATION_CONFIGS,
  BottomSheetBackgroundProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import type { Props, Ref } from './types';

import Backdrop from '../Backdrop';
import { LinearGradient } from 'expo-linear-gradient';
import { ReduceMotion } from 'react-native-reanimated';
import Animated from 'react-native-reanimated';
import Show from '../../Show';
import { dimensions } from '@foundation';
import React, { forwardRef, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import styles from './styles';
import { useBottomSheetBackHandler } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
      gradientColors,
      gradientLocations,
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
      paddingBottom: disableBottomPadding ? 0 : Math.max(bottom, paddingBottom),
      flex: 1,
    };

    const animatedProps = snapPoints
      ? null
      : {
          contentHeight: animatedContentHeight,
          handleHeight: animatedHandleHeight,
        };

    const gradientBackgroundComponent = useMemo(
      () =>
        gradientColors
          ? ({ style }: BottomSheetBackgroundProps) => (
              <Animated.View style={style}>
                <LinearGradient
                  colors={gradientColors as [string, string, ...string[]]}
                  locations={gradientLocations}
                  style={gradientStyle.fill}
                />
              </Animated.View>
            )
          : undefined,
      [gradientColors, gradientLocations]
    );
    // Only render the basic components when snap points are provided.
    return (
      <BottomSheetModal
        ref={ref}
        animationConfigs={animationConfig}
        backgroundComponent={gradientBackgroundComponent}
        handleIndicatorStyle={styles.handle}
        keyboardBlurBehavior="restore"
        snapPoints={snapPoints ?? (animatedSnapPoints as unknown as string[])}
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

const gradientStyle = StyleSheet.create({
  fill: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default React.memo(BottomSheet);
