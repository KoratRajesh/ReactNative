import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { convertBase100ToHex } from '@utils';
import { memo, useEffect } from 'react';

const CARD_WIDTH = 115;
const CARD_HEIGHT = 144;
const SECTIONS = [0, 1, 2];
const CARDS_PER_SECTION = [0, 1, 2];

const ShimmerCard = memo(
  ({ animatedStyle }: { animatedStyle: StyleProp<ViewStyle> }) => (
    <View style={styles.cardContainer}>
      <Animated.View style={[animatedStyle, styles.shimmerBox]} />
    </View>
  )
);

const ShimmerSection = memo(
  ({ animatedStyle }: { animatedStyle: StyleProp<ViewStyle> }) => (
    <View style={styles.listContent}>
      {CARDS_PER_SECTION.map((i) => (
        <ShimmerCard
          key={`profile-shimmer-${i}`}
          animatedStyle={animatedStyle}
        />
      ))}
    </View>
  )
);

const CuratingProfilesView = () => {
  const pulseAnim = useSharedValue(1);
  useEffect(() => {
    pulseAnim.value = withRepeat(withTiming(0.4, { duration: 800 }), -1, true);
  }, [pulseAnim]);
  const animatedPulseStyle = useAnimatedStyle(() => ({
    opacity: pulseAnim.value,
  }));

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.curatedTitleText} variant="h3">
        Curated profiles
      </StyledText>
      <StyledText style={styles.text} variant="b2-m">
        Riya is curating the profile, will be ready in a minute.
      </StyledText>
      <View style={styles.shimmerContainer}>
        {SECTIONS.map((i) => (
          <ShimmerSection
            key={`section-shimmer-${i}`}
            animatedStyle={animatedPulseStyle}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    height: CARD_HEIGHT,
    width: CARD_WIDTH,
  },
  curatedTitleText: {
    color: colors.greenShades.gShadesGreen_8,
    paddingHorizontal: dimensions[5],
  },
  listContent: {
    flexDirection: 'row',
    gap: 17,
    paddingHorizontal: dimensions[5],
  },
  shimmerBox: {
    backgroundColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: 20,
    flex: 1,
  },
  shimmerContainer: {
    gap: 28,
  },
  text: {
    color: colors.typography.typoSecondary,
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    gap: dimensions[3],
    paddingBottom: dimensions[5],
  },
});

export default memo(CuratingProfilesView);
