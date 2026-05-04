import {
  StyleSheet,
  View,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useMemo } from 'react';
import { LikeIcon, ShareIcon, StyledText, UnlikeIcon } from '@components';
import { colors } from '@foundation';
import { MemeInsight } from '@api/v2/meme-insights/types';
import FastImage from '@d11/react-native-fast-image';

interface Props {
  insight?: MemeInsight | null;
  onPressLike: (insight: MemeInsight) => void;
  onPressUnlike: (insight: MemeInsight) => void;
  onPress: (insight: MemeInsight) => void;
  onPressShare?: (insight: MemeInsight) => void;
  containerStyle?: StyleProp<ViewStyle>;
  variant?: 'compact' | 'expanded';
  isHideLikeAndUnlike: boolean;
}

const DEFAULT_GRADIENT = ['#273A47', '#736E64'] as [
  string,
  string,
  ...string[]
];

const MatchMakerInsightCard = ({
  insight,
  onPressLike,
  onPressUnlike,
  onPress,
  onPressShare,
  containerStyle,
  variant = 'compact',
  isHideLikeAndUnlike,
}: Props) => {
  const gradient = useMemo(
    () =>
      (insight?.gradient ?? DEFAULT_GRADIENT) as [string, string, ...string[]],
    [insight?.gradient]
  );

  const isExpanded = variant === 'expanded';
  const onTapCard = useCallback(() => {
    if (!insight) return;
    onPress(insight);
  }, [insight, onPress]);

  const onTapLike = useCallback(() => {
    if (!insight) return;
    onPressLike(insight);
  }, [insight, onPressLike]);

  const onTapUnlike = useCallback(() => {
    if (!insight) return;
    onPressUnlike(insight);
  }, [insight, onPressUnlike]);

  return (
    <Pressable
      style={[
        styles.insightWrap,
        isExpanded && styles.expandedWrap,
        containerStyle,
      ]}
      onPress={onTapCard}
    >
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
          source={require('@images/chat-screen/dating-coach.webp')}
          style={styles.coachImage}
        />
        <StyledText style={styles.coachText} variant="b2-i">
          From our conversation
        </StyledText>
        <View style={styles.actionButtonsContainer}>
          {!isHideLikeAndUnlike ? (
            <>
              <Pressable style={styles.actionButton} onPress={onTapUnlike}>
                <UnlikeIcon strokeColor={colors.greenShades.gShadesGreen_9} />
              </Pressable>
              <Pressable style={styles.actionButton} onPress={onTapLike}>
                <LikeIcon strokeColor={colors.greenShades.gShadesGreen_9} />
              </Pressable>
            </>
          ) : null}
          {onPressShare ? (
            <Pressable
              style={styles.actionButton}
              onPress={() => insight && onPressShare(insight)}
            >
              <ShareIcon color={colors.greenShades.gShadesGreen_9} size={16} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <StyledText
        numberOfLines={3}
        style={[styles.insightText, isExpanded && styles.expandedInsightText]}
        variant={isExpanded ? 'b2' : 'b2-m'}
      >
        {insight?.insightText ?? ''}
      </StyledText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    padding: 4,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  chatHeaderContainer: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  chatSectionBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  coachImage: { aspectRatio: 1, height: 16 },
  coachText: { color: colors.typography.tDisabled, flex: 1 },
  expandedInsightText: {
    lineHeight: 20,
    marginTop: 0,
  },
  expandedWrap: {
    borderRadius: 20,
    gap: 12,
    padding: 16,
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
});

export default memo(MatchMakerInsightCard);
