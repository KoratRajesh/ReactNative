/* eslint-disable react-native/no-color-literals */
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';

import { Album, MAX_HEADER_HEIGHT, MIN_HEADER_HEIGHT } from './Model';
import Track from './Track';
import ShufflePlay, { BUTTON_HEIGHT } from './ShufflePlay';
import Header from './Header';

interface ContentProps {
  album: Album;
  y: Animated.Value<number>;
}

const { interpolateNode, Extrapolate } = Animated;

export default ({ album: { artist, tracks }, y }: ContentProps) => {
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: false }
  );
  const height = interpolateNode(y, {
    inputRange: [-MAX_HEADER_HEIGHT, -BUTTON_HEIGHT / 2],
    outputRange: [0, MAX_HEADER_HEIGHT + BUTTON_HEIGHT],
    extrapolate: Extrapolate.CLAMP,
  });
  const opacity = interpolateNode(y, {
    inputRange: [-MAX_HEADER_HEIGHT / 2, 0, MAX_HEADER_HEIGHT / 2],
    outputRange: [0, 1, 0],
    extrapolate: Extrapolate.CLAMP,
  });
  return (
    <Animated.ScrollView
      scrollEventThrottle={1}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[1]}
      style={styles.container}
      onScroll={handleScroll}
    >
      <View style={styles.cover}>
        <Animated.View style={[styles.gradient, { height }]}>
          <LinearGradient
            colors={['transparent', 'rgba(0, 0, 0, 0.2)', 'black']}
            end={[0, 1]}
            start={[0, 0.3]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <View style={styles.artistContainer}>
          <Animated.Text style={[styles.artist, { opacity }]}>
            {artist}
          </Animated.Text>
        </View>
      </View>
      <View style={styles.header}>
        <Header {...{ y, artist }} />
        <ShufflePlay />
      </View>
      <View style={styles.tracks}>
        {tracks.map((track, key) => (
          // eslint-disable-next-line react/jsx-key
          <Track index={key + 1} {...{ track, key, artist }} />
        ))}
      </View>
    </Animated.ScrollView>
  );
};

const styles = StyleSheet.create({
  artist: {
    color: 'white',
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  artistContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingTop: MIN_HEADER_HEIGHT - BUTTON_HEIGHT / 2,
  },
  cover: {
    height: MAX_HEADER_HEIGHT - BUTTON_HEIGHT,
  },
  gradient: {
    alignItems: 'center',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  header: {
    marginTop: -BUTTON_HEIGHT,
  },
  tracks: {
    backgroundColor: 'black',
    paddingTop: 32,
  },
});
