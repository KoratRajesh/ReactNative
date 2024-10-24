import {
  Animated,
  Dimensions,
  PanResponder,
  View,
  // StatusBar,
  // Platform,
} from 'react-native';
import type { GestureSheetRef, Props } from './types';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';

import { colors } from '@foundation';
import styles from './styles';
const screenHeight = Dimensions.get('screen').height;

// const statusBarHeight = StatusBar.currentHeight ?? 0;
// const isWeirdDevice = Platform.OS === 'android' && statusBarHeight < 28;
// console.log('isWeirdDevice', isWeirdDevice);
const diff = 44 + 48 + 20;
// const diff = isWeirdDevice ? 44 + 48 + 20 : 96;
const sheetMaxHeight = screenHeight - diff;
const sheetMinHeight = screenHeight - diff - 162;

const MAX_Y = sheetMinHeight - sheetMaxHeight;
const MIN_Y = 0;

const THRESHOLD = 60;

const GestureSheet = forwardRef<GestureSheetRef, Props>(
  (
    {
      children,
      handlerContainerBackgroundColor,
      handlerBackgroundColor,
      onHeightChange,
    },
    ref
  ) => {
    const lastRef = useRef(0);
    const sheetRef = useRef(new Animated.Value(0)).current;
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

    const autoSpring = useCallback(
      (value: number) => {
        lastRef.current = value;
        Animated.spring(sheetRef, {
          toValue: lastRef.current,
          useNativeDriver: false,
        }).start();
      },
      [sheetRef]
    );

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

    const expandSheet = useCallback(() => {
      autoSpring(MAX_Y);
    }, [autoSpring]);

    const collapseSheet = useCallback(() => {
      autoSpring(MIN_Y);
    }, [autoSpring]);

    useImperativeHandle(
      ref,
      () => {
        return {
          expand: expandSheet,
          collapse: collapseSheet,
        };
      },
      [collapseSheet, expandSheet]
    );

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
  }
);

export default GestureSheet;
