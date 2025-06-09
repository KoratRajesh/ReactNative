import { Animated } from 'react-native';
import type { Props } from './types';
import { useEffect, useRef } from 'react';

// const Show = ({ children, when, fallback = null }: Props) => {
//   return when ? children : fallback;
// };

const Show = ({
  children,
  when,
  fallback = null,
  animate = false,
  delay = 0,
}: Props) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (when && animate) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          delay,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animate, delay, opacity, when]);

  if (!when) return fallback;
  if (!animate) return children;
  return (
    <Animated.View
      style={{
        opacity,
      }}
    >
      {children}
    </Animated.View>
  );
};

export default Show;
