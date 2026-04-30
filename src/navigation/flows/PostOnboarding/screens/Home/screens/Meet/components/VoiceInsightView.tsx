import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@foundation';
import { memo, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { ArrowDivider, ArrowIcon, StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { MemeInsight } from '@api/v2/meme-insights/types';

interface Props {
  insight?: MemeInsight;
  onPress: () => void;
  isLoading: boolean;
}
const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);
const DEFAULT_GRADIENT = ['#273A47', '#736E64'] as const;

const VoiceInsightView = ({ insight, onPress, isLoading }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  if (!insight) return null;
  const gradient = insight.gradient ?? DEFAULT_GRADIENT;
  return (
    <Pressable style={styles.wrapper} onPress={isLoading ? undefined : onPress}>
      <View style={styles.fullWidth}>
        <View style={styles.topBgCard} />
        <View style={styles.contentCard}>
          <View style={styles.yourType}>
            <StyledText style={styles.yourTypeText} variant="b2">
              {isLoading ? 'SUMMARISING YOUR TYPE...' : 'YOUR TYPE'}
            </StyledText>
            <ArrowIcon color={colors.greenShades.gShadesGreen_8} size={8} />
          </View>
          {isLoading ? (
            <View style={styles.textShimmer}>
              <ShimmerPlaceholder style={styles.titleShimmer1} />
              <ShimmerPlaceholder style={styles.titleShimmer2} />
            </View>
          ) : (
            <StyledText
              numberOfLines={2}
              style={styles.insightText}
              variant="b2"
            >
              {insight.insightText}
            </StyledText>
          )}
          <View style={styles.iconWrapper}>
            <LinearGradient
              colors={gradient as [string, string, ...string[]]}
              style={styles.bgOverlay}
            />
            {isLoading ? (
              <AnimatedLottieView
                ref={lottieRef}
                autoPlay
                cacheComposition
                loop
                source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
                speed={1}
                style={styles.piLottie}
              />
            ) : (
              <FastImage
                resizeMode="contain"
                source={{ uri: insight.graphic || '' }}
                style={styles.image}
              />
            )}
          </View>
        </View>
      </View>
      <View style={styles.divider}>
        <ArrowDivider width={120} />
      </View>
    </Pressable>
  );
};

const border = '#061724';
const styles = StyleSheet.create({
  bgOverlay: StyleSheet.absoluteFillObject,
  contentCard: {
    backgroundColor: colors.typography.vampireBlack,
    borderColor: border,
    borderRadius: 20,
    borderWidth: 2,
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  divider: { opacity: 0.5 },
  fullWidth: { width: '100%' },
  iconWrapper: {
    borderRadius: 13,
    overflow: 'hidden',
    padding: 4,
    position: 'absolute',
    right: 16,
    top: -20,
  },
  image: { aspectRatio: 1, height: 32 },
  insightText: { color: colors.typography.tDisabled },
  piLottie: { aspectRatio: 1, height: 32 },
  textShimmer: {
    gap: 8,
    paddingVertical: 8,
  },
  titleShimmer1: {
    borderRadius: 6,
    height: 6,
    width: '100%',
  },
  titleShimmer2: {
    borderRadius: 6,
    height: 6,
    width: '80%',
  },
  topBgCard: {
    backgroundColor: colors.common.white_8,
    borderRadius: 20,
    height: 50,
    left: 18,
    position: 'absolute',
    right: 18,
    top: 12,
  },
  wrapper: { alignItems: 'center', gap: 28, paddingHorizontal: 20 },
  yourType: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  yourTypeText: {
    color: colors.greenShades.gShadesGreen_8,
    fontSize: 10,
    letterSpacing: 2,
  },
});

export default memo(VoiceInsightView);
