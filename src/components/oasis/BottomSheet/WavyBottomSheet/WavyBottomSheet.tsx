import { useCallback, useState } from 'react';
// TODO: Remove react navigation as peer-dependency when this bottom sheet is removed.
import { useFocusEffect } from '@react-navigation/native';
import { Portal } from '@gorhom/portal';
import Animated, {
  Easing,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';

import WavyTopContainer from '../../WavyTopContainer';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

// TODO: Add story for this component.
const WavyBottomSheet = ({ isVisible = false, children, style }: Props) => {
  const [isScreenFocused, setIsScreenFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);

      return () => setIsScreenFocused(false);
    }, [])
  );

  return isScreenFocused && isVisible ? (
    <Portal hostName="WavyBottomSheetPortalHost">
      <Animated.View
        style={styles.wrapper}
        entering={SlideInDown.easing(Easing.bezierFn(0.16, 1, 0.3, 1)).duration(
          500
        )}
        exiting={SlideOutDown.easing(Easing.bezierFn(0.5, 0, 0.75, 0))
          .duration(400)
          .delay(50)}
      >
        <WavyTopContainer
          backgroundColor={colors._newColors.common.white}
          style={{ ...styles.bottomSheet, ...style }}
        >
          {children}
        </WavyTopContainer>
      </Animated.View>
    </Portal>
  ) : null;
};

export default WavyBottomSheet;
