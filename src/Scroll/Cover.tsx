/* eslint-disable react-native/no-color-literals */

import { Image, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { Album, MAX_HEADER_HEIGHT, HEADER_DELTA } from './Model';
import { BUTTON_HEIGHT } from './ShufflePlay';

interface CoverProps {
  album: Album;
  y: Animated.Value<number>;
}

const { interpolateNode, Extrapolate } = Animated;

export default ({ album: { cover }, y }: CoverProps) => {
  const scale: any = interpolateNode(y, {
    inputRange: [-MAX_HEADER_HEIGHT, 0],
    outputRange: [4, 1],
    extrapolateRight: Extrapolate.CLAMP,
  });
  const opacity = interpolateNode(y, {
    inputRange: [-64, 0, HEADER_DELTA],
    outputRange: [0, 0.2, 1],
    extrapolate: Extrapolate.CLAMP,
  });
  return (
    <Animated.View style={[styles.container, { transform: [{ scale }] }]}>
      <Image source={cover} style={styles.image} />
      <Animated.View
        style={{
          ...StyleSheet.absoluteFillObject,
          backgroundColor: 'black',
          opacity,
        }}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    height: MAX_HEADER_HEIGHT + BUTTON_HEIGHT * 2,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    height: undefined,
    width: undefined,
  },
});
