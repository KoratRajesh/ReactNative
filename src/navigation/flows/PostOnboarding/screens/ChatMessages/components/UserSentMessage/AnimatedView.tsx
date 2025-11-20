import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

const AnimatedView = React.memo(
  ({ children }: { children: React.ReactNode }) => {
    const translateY = useRef(new Animated.Value(80)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, [translateY, opacity]);

    return (
      <Animated.View
        style={{
          transform: [{ translateY: translateY }],
          opacity: opacity,
        }}
      >
        {children}
      </Animated.View>
    );
  }
);
export default AnimatedView;
