import {
  StyleSheet,
  View,
  ScrollView,
  Dimensions,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { GradientText, MatchMakerIcon, StyledText } from '@components';
import { convertBase100ToHex } from '@utils';
import FastImage from '@d11/react-native-fast-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect, memo } from 'react';

const screenWidth = Dimensions.get('window').width - 64;
const GAP = 12;
const CARD_WIDTH = (screenWidth - GAP * 2) / 3;
const CARD_HEIGHT = 140;
const ROWS = [
  'shimmer-row-1',
  'shimmer-row-2',
  'shimmer-row-3',
  'shimmer-row-4',
];
const COLS = ['shimmer-col-1', 'shimmer-col-2', 'shimmer-col-3'];

const IMAGES = {
  COACH: require('@images/chat-screen/dating-coach.webp'),
};
const GRADIENT_COLORS = ['#273A47', '#736E64'];

const ProfileCardShimmer = memo(
  ({ animatedStyle }: { animatedStyle: StyleProp<ViewStyle> }) => (
    <Animated.View style={[styles.cardContainer, animatedStyle]} />
  )
);

const MatchMakerLoadingView = () => {
  const pulseAnim = useSharedValue(1);
  useEffect(() => {
    pulseAnim.value = withRepeat(withTiming(0.4, { duration: 800 }), -1, true);
  }, [pulseAnim]);

  const animatedPulseStyle = useAnimatedStyle(() => ({
    opacity: pulseAnim.value,
  }));

  return (
    <ScrollView
      contentContainerStyle={styles.contentContainerStyle}
      showsVerticalScrollIndicator={false}
      style={styles.scrollview}
    >
      <View style={styles.container}>
        <GradientText
          fontFamily={GTMaruFont.Medium}
          fontSize={28}
          gradientColors={GRADIENT_COLORS}
          style={styles.gradientText}
          variant={'h-ultra'}
        >
          01
        </GradientText>
        <View style={styles.chatSectionContainer}>
          <View style={styles.chatHeaderContainer}>
            <FastImage
              resizeMode="contain"
              source={IMAGES.COACH}
              style={styles.coachImage}
            />

            <StyledText style={styles.coachText} variant="b2-i">
              From our conversation
            </StyledText>
          </View>
          <Animated.View style={[styles.shimmerText, animatedPulseStyle]} />
          <Animated.View style={[styles.shimmerText, animatedPulseStyle]} />
          <Animated.View
            style={[
              styles.shimmerText,
              styles.shimmerTextShort,
              animatedPulseStyle,
            ]}
          />
        </View>
        <View style={styles.vibeSectionHeader}>
          <MatchMakerIcon
            color={colors.primary.blueShadesBlue_10}
            fillColor={colors.common.transparent}
            size={16}
          />
          <StyledText style={styles.vibeText} variant="b2-m">
            You will vibe well with
          </StyledText>
        </View>
        <View style={styles.sectionContainer}>
          {ROWS.map((rowId) => (
            <View key={rowId} style={styles.rowContainer}>
              {COLS.map((colId) => (
                <ProfileCardShimmer
                  key={colId}
                  animatedStyle={animatedPulseStyle}
                />
              ))}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.md,
    height: CARD_HEIGHT,
    width: CARD_WIDTH,
  },
  chatHeaderContainer: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  chatSectionContainer: {
    backgroundColor: colors.common.black + convertBase100ToHex(50),
    borderRadius: 16,
    gap: 8,
    padding: 12,
  },
  coachImage: { aspectRatio: 1, height: 16 },
  coachText: { color: colors.typography.tDisabled },
  container: {
    backgroundColor: colors.common.black_30,
    borderRadius: 20,
    padding: 12,
  },
  contentContainerStyle: {
    paddingBottom: 78,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
  },
  gradientText: { alignSelf: 'flex-end', width: 32 },
  rowContainer: {
    flexDirection: 'row',
    gap: GAP,
  },
  scrollview: { flex: 1 },
  sectionContainer: {
    gap: dimensions[5],
  },
  shimmerText: {
    backgroundColor: colors.common.white_8,
    borderRadius: 4,
    height: 8,
    width: '100%',
  },
  shimmerTextShort: { width: '80%' },
  vibeSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
    paddingTop: 24,
  },
  vibeText: { color: colors.common.white },
});

export default memo(MatchMakerLoadingView);
