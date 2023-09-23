import { colors } from '@foundation';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolate,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const { width } = Dimensions.get('screen');
const itemWidth = width * 0.8;

const SnapCarousel = () => {
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.x;
  });
  return (
    <View style={styles.flex}>
      <Animated.ScrollView
        horizontal
        contentContainerStyle={styles.list}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth}
        onScroll={scrollHandler}
      >
        {[1, 23, 4, 5, 6, 7, 43, 4233, 232, 32, 323, 232, 32].map((index) => (
          <Item key={index} index={index} scrollY={scrollY} />
        ))}
      </Animated.ScrollView>
    </View>
  );
};

const Item = ({ index, scrollY }) => {
  const itemScaleStyle = useAnimatedStyle(() => {
    const input = [
      index * itemWidth - itemWidth,
      index * itemWidth,
      index * itemWidth + itemWidth,
    ];
    const output = [0.8, 1, 0.8];
    const clamp = {
      extrapolateLeft: Extrapolate.CLAMP,
      extrapolateRight: Extrapolate.CLAMP,
    };
    return {
      transform: [{ scale: interpolate(scrollY.value, input, output, clamp) }],
    };
  });
  return <Animated.View style={[styles.item, itemScaleStyle]} />;
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  item: {
    backgroundColor: colors.red,
    borderRadius: 10,
    height: itemWidth,
    width: itemWidth,
  },
  list: {
    alignItems: 'center',
    paddingHorizontal: (width - itemWidth) / 2,
  },
});

export default SnapCarousel;
