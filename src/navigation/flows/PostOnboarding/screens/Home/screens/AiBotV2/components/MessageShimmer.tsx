import {
  LeftAngleTriangle2,
  RightAngleTriangle,
} from '@components/shapes/Triangle/Triangle';
import { borderRadii, colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, StyleSheet, View } from 'react-native';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);
const WINDOW_WIDTH = Dimensions.get('window').width;

const MessageShimmer = () => {
  return (
    <View style={styles.container}>
      {/* Bot Message Shimmer (Left) */}
      <View style={styles.botMessageRow}>
        <View style={styles.botTriangleContainer}>
          <LeftAngleTriangle2 color="#E3F0F4" size={dimensions[3.5]} />
        </View>
        <View style={styles.botShimmerBubble}>
          <ShimmerPlaceholder
            style={styles.shimmerLine}
            shimmerColors={[
              colors.background.shimmerInnerBackground2,
              colors.background.shimmerInnerBackground2,
            ]}
          />
          <ShimmerPlaceholder
            style={[styles.shimmerLine, styles.shimmerLineShort]}
            shimmerColors={[
              colors.background.shimmerInnerBackground2,
              colors.background.shimmerInnerBackground2,
            ]}
          />
        </View>
      </View>

      {/* User Message Shimmer (Right) */}
      <View style={styles.userMessageRow}>
        <View style={styles.userTriangleContainer}>
          <RightAngleTriangle
            color={colors.background.white}
            size={dimensions[3]}
          />
        </View>
        <View style={styles.userShimmerBubble}>
          <ShimmerPlaceholder
            style={styles.shimmerLine}
            shimmerColors={[
              colors.background.shimmerInnerBackground,
              colors.background.shimmerInnerBackground,
            ]}
          />
          <ShimmerPlaceholder
            style={[styles.shimmerLine, styles.shimmerLineShort]}
            shimmerColors={[
              colors.background.shimmerInnerBackground,
              colors.background.shimmerInnerBackground,
            ]}
          />
        </View>
      </View>
    </View>
  );
};

export default MessageShimmer;

const styles = StyleSheet.create({
  botMessageRow: {
    flexDirection: 'row',
    marginBottom: dimensions[2],
    marginLeft: dimensions[2],
  },
  botShimmerBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.shimmerBackground,
    borderColor: colors.background.shimmerBackground,
    borderRadius: borderRadii.md,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    margin: dimensions[3],
    marginVertical: dimensions[1.5],
    maxWidth: WINDOW_WIDTH * 0.6,
    minWidth: WINDOW_WIDTH * 0.4,
    padding: dimensions[3],
  },
  botTriangleContainer: {
    left: 2.2,
    position: 'absolute',
    top: 11.8 / 2,
    zIndex: 1,
  },
  container: {
    paddingVertical: dimensions[2],
  },
  shimmerLine: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.sm,
    height: 12,
    marginBottom: dimensions[1.5],
    width: '100%',
  },
  shimmerLineShort: {
    marginBottom: 0,
    width: '60%',
  },
  userMessageRow: {
    flexDirection: 'row-reverse',
    marginRight: dimensions[2],
  },
  userShimmerBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderTopRightRadius: 0,
    borderWidth: 1.5,
    margin: dimensions[3],
    marginVertical: dimensions[1.5],
    maxWidth: WINDOW_WIDTH * 0.5,
    minWidth: WINDOW_WIDTH * 0.35,
    padding: dimensions[3],
  },
  userTriangleContainer: {
    position: 'absolute',
    right: 2,
    top: 11.8 / 2,
    zIndex: 1,
  },
});
