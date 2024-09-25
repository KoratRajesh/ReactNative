import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  View,
} from 'react-native';
import { useEffect, useRef } from 'react';
import { colors } from '@foundation';

import type { Props } from './types';

const screenHeight = Dimensions.get('window').height;
const sheetMaxHeight = screenHeight * 0.93;
const sheetMinHeight = screenHeight * 0.75;

const MAX_Y = sheetMinHeight - sheetMaxHeight;
const MIN_Y = 0;

const THRESHOLD = 60;

const BottomSheetPanResponder = ({
  children,
  handlerContainerBackgroundColor,
  handlerBackgroundColor,
  onHeightChange,
}: Props) => {
  const lastRef = useRef(0);
  const sheetRef = useRef(new Animated.Value(MAX_Y)).current;
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        sheetRef.setOffset(lastRef.current);
      },
      onPanResponderMove: (_, gesture) => {
        sheetRef.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        sheetRef.flattenOffset();

        if (gesture.dy > 0) {
          // dragging down
          if (gesture.dy <= THRESHOLD) {
            autoSpring(MAX_Y);
          } else {
            autoSpring(MIN_Y);
          }
        } else {
          // dragging up
          if (gesture.dy >= -THRESHOLD) {
            autoSpring(MIN_Y);
          } else {
            autoSpring(MAX_Y);
          }
        }
      },
    })
  ).current;

  const autoSpring = (value: number) => {
    lastRef.current = value;
    Animated.spring(sheetRef, {
      toValue: lastRef.current,
      useNativeDriver: false,
    }).start();
  };

  const animatedStyles = {
    height: sheetRef.interpolate({
      inputRange: [MAX_Y, MIN_Y],
      outputRange: [sheetMaxHeight, sheetMinHeight],
      extrapolate: 'clamp',
    }),
  };

  const handlerContainerStyle = {
    backgroundColor:
      handlerContainerBackgroundColor ?? colors.monoVariants.chillGrey_2,
  };
  const handlerStyle = {
    backgroundColor: handlerBackgroundColor ?? colors.common.white,
  };

  useEffect(() => {
    const listener = sheetRef.addListener(({ value }) => {
      if (onHeightChange) {
        onHeightChange(value);
      }
    });
    return () => {
      sheetRef.removeListener(listener);
    };
  }, [onHeightChange, sheetRef]);

  return (
    <Animated.View style={[styles.sheetContainer, animatedStyles]}>
      <View
        style={[styles.dragbarContainer, handlerContainerStyle]}
        {...panResponder.panHandlers}
      >
        <View style={[styles.dragBar, handlerStyle]} />
      </View>
      {children}
    </Animated.View>
  );
};

export default BottomSheetPanResponder;

const styles = StyleSheet.create({
  dragBar: {
    borderRadius: 12,
    height: 6,
    width: 80,
  },
  dragbarContainer: {
    alignItems: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 2,
    height: 40,
    justifyContent: 'center',
    width: '100%',
  },
  sheetContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    bottom: 0,
    elevation: 20,
    position: 'absolute',
    width: '100%',
  },
});
