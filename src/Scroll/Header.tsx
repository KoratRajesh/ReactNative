/* eslint-disable react-native/no-color-literals */
import { StyleSheet } from 'react-native';
import Constants from 'expo-constants';
import Animated, {
  Extrapolate,
  interpolateNode,
} from 'react-native-reanimated';
import { MIN_HEADER_HEIGHT, HEADER_DELTA } from './Model';
import { BUTTON_HEIGHT } from './ShufflePlay';

interface HeaderProps {
  artist: string;
  y: Animated.Value<number>;
}

export default ({ artist, y }: HeaderProps) => {
  const opacity = interpolateNode(y, {
    inputRange: [HEADER_DELTA - 16, HEADER_DELTA],
    outputRange: [0, 1],
    extrapolate: Extrapolate.CLAMP,
  });
  const textOpacity = interpolateNode(y, {
    inputRange: [HEADER_DELTA - 8, HEADER_DELTA - 4],
    outputRange: [0, 1],
    extrapolate: Extrapolate.CLAMP,
  });
  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Animated.Text style={[styles.title, { opacity: textOpacity }]}>
        {artist}
      </Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'black',
    height: MIN_HEADER_HEIGHT,
    left: 0,
    paddingTop: Constants.statusBarHeight,
    position: 'absolute',
    right: 0,
    top: BUTTON_HEIGHT / 2 - MIN_HEADER_HEIGHT,
  },
  title: {
    color: 'white',
    fontSize: 16,
    fontWeight: '400',
    textAlign: 'center',
  },
});
