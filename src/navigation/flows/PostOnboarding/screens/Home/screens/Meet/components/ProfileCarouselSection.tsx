import { StyleSheet, View, Pressable, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useMemo } from 'react';
import {
  LikeIcon,
  SearchIcon,
  ShareIcon,
  StyledText,
  UnlikeIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { MemeInsight } from '@api/v2/meme-insights/types';
import FastImage from '@d11/react-native-fast-image';

const GRADIENT_COLORS = ['#273A47', '#736E64'];
const IMAGES = {
  COACH: require('@images/chat-screen/dating-coach.webp'),
};
const seeAllCardBg = '#05141F';
const DEFAULT_BG_GRADIENT = ['#313F36', '#000000'] as [
  string,
  string,
  ...string[]
];

interface Props {
  insight?: MemeInsight | null;
  bgGradient?: string[];
  onPressShare: (insight: MemeInsight) => void;
  onPressInsight: (insight: MemeInsight) => void;
  onPressUnlike: (insight: MemeInsight) => void;
  onPressLike: (insight: MemeInsight) => void;
}

const ProfileCarouselSection = ({
  insight,
  bgGradient = DEFAULT_BG_GRADIENT,
  onPressInsight,
  onPressUnlike,
  onPressLike,
  onPressShare,
}: Props) => {
  const gradient = useMemo(
    () =>
      (insight?.gradient ?? GRADIENT_COLORS) as [string, string, ...string[]],
    [insight?.gradient]
  );
  const onTapCard = useCallback(() => {
    if (!insight) return;
    onPressInsight(insight);
  }, [insight, onPressInsight]);

  const onTapLike = useCallback(() => {
    if (!insight) return;
    onPressLike(insight);
  }, [insight, onPressLike]);

  const onTapUnlike = useCallback(() => {
    if (!insight) return;
    onPressUnlike(insight);
  }, [insight, onPressUnlike]);

  const onTapShare = useCallback(() => {
    if (!insight) return;
    onPressShare(insight);
  }, [insight, onPressShare]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={bgGradient as [string, string, ...string[]]}
        style={styles.bgGradient}
      />
      <FastImage
        resizeMode="contain"
        source={{ uri: insight?.graphic ?? '' }}
        style={styles.graphicIcon}
      />
      <View style={styles.actionButtonsContainer}>
        <Pressable style={styles.actionButton} onPress={onTapUnlike}>
          <UnlikeIcon strokeColor={colors.greenShades.gShadesGreen_9} />
        </Pressable>
        <Pressable style={styles.actionButton} onPress={onTapLike}>
          <LikeIcon strokeColor={colors.greenShades.gShadesGreen_9} />
        </Pressable>
      </View>
      <View style={styles.insightContentContainer}>
        <View style={styles.shareWrap}>
          <Pressable style={styles.shareButton} onPress={onTapShare}>
            <ShareIcon color={colors.background.tidalGreen} size={14} />
            <StyledText style={styles.shareText} variant="b2-m">
              Share
            </StyledText>
          </Pressable>
        </View>
        <Pressable style={styles.insightWrap} onPress={onTapCard}>
          <LinearGradient colors={gradient} style={styles.chatSectionBg} />
          {insight?.pattern ? (
            <FastImage
              source={{ uri: insight.pattern }}
              style={styles.patternImage}
            />
          ) : null}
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
          <StyledText
            numberOfLines={4}
            style={styles.insightText}
            variant="b2-m"
          >
            {insight?.insightText ?? ''}
          </StyledText>
        </Pressable>
      </View>
      <View style={styles.emptyStateContainer}>
        <SearchIcon color={colors.typography.onyx} size={12} />
        <StyledText style={styles.emptyStateText} variant="c1-m">
          No one yet. Riya checks every day.
        </StyledText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    padding: 4,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    right: 10,
    top: 4,
  },
  bgGradient: StyleSheet.absoluteFillObject,
  chatHeaderContainer: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  chatSectionBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  coachImage: { aspectRatio: 1, height: 16 },
  coachText: { color: colors.typography.tDisabled, flex: 1 },
  container: {
    backgroundColor: colors.common.black_30,
    borderRadius: 20,
    marginHorizontal: dimensions[2],
    overflow: 'hidden',
    paddingBottom: 12,
    paddingHorizontal: 12,
    width: Dimensions.get('window').width * 0.8,
  },
  emptyStateContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingBottom: 4,
    paddingTop: 16,
  },
  emptyStateText: {
    color: colors.typography.onyx,
  },
  graphicIcon: {
    height: 32,
    left: 8,
    top: 10,
    width: 40,
    zIndex: 1,
  },
  insightContentContainer: {
    paddingBottom: 34,
  },
  insightText: {
    color: colors.common.white,
    marginTop: 4,
  },
  insightWrap: {
    borderRadius: 16,
    gap: 8,
    overflow: 'hidden',
    padding: 12,
  },
  patternImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
  },
  shareButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    height: 36,
    justifyContent: 'center',
  },
  shareText: {
    color: colors.background.tidalGreen,
  },
  shareWrap: {
    backgroundColor: seeAllCardBg,
    borderRadius: 24,
    bottom: 0,
    height: 60,
    justifyContent: 'flex-end',
    left: 0,
    position: 'absolute',
    right: 0,
  },
});

export default memo(ProfileCarouselSection);
