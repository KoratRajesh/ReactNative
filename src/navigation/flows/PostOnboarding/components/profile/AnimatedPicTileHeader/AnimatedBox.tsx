/* eslint-disable react-native/no-color-literals */
import { useEffect } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

export const AnimatedBox = () => {
  const animatedHeight = useSharedValue(100); // Initial height of AnimatedBox
  const scrollEnabled = useSharedValue(false); // To control when the scroll starts

  useEffect(() => {
    // Expand the AnimatedBox when the component mounts
    animatedHeight.value = withTiming(300, { duration: 1000 }); // Expanding height
  }, [animatedHeight]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: animatedHeight.value,
    };
  });

  const handleScroll = () => {
    if (scrollEnabled.value) return; // Prevent scrolling if not enabled
    scrollEnabled.value = true; // Allow scrolling after collapse

    // Collapse the AnimatedBox and then allow scrolling
    animatedHeight.value = withTiming(100, { duration: 500 }, () => {
      runOnJS(() => {
        scrollEnabled.value = true;
      });
    });
  };

  return (
    <ScrollView
      // scrollEnabled={scrollEnabled.value} // Disable scroll until collapse is done
      onScrollBeginDrag={handleScroll} // Trigger collapse on scroll start
    >
      <Animated.View style={[styles.animatedBox, animatedStyle]} />
      <View style={styles.view} />
      <View style={styles.view} />
      <View style={styles.view} />
      <View style={styles.view} />
      <View style={styles.view} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  animatedBox: {
    backgroundColor: 'blue',
    width: '100%',
  },
  view: {
    backgroundColor: 'gray',
    height: 200,
    marginBottom: 10,
  },
});
