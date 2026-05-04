import { StyleSheet, View, Pressable, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useMemo } from 'react';
import ProfileCard from './ProfileCard';
import {
  GradientText,
  MatchMakerIcon,
  SearchIcon,
  ShareIcon,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { Profile } from '@api/v3/matches/types';
import { MemeInsight } from '@api/v2/meme-insights/types';
import FastImage from '@d11/react-native-fast-image';
import MatchMakerInsightCard from './MatchMakerInsightCard';

const GRADIENT_COLORS = ['#273A47', '#736E64'];
const DEFAULT_BG_GRADIENT = ['#313F36', '#000000'] as [
  string,
  string,
  ...string[]
];

interface Props {
  totalCount: number;
  title: string;
  profiles: Profile[];
  onPressProfile: (profile: Profile) => void;
  onProfileVisible: (id: number) => void;
  insight?: MemeInsight | null;
  bgGradient?: string[];
  index: number;
  onPressSeeAll: () => void;
  onPressInsight: (insight: MemeInsight) => void;
  onPressUnlike: (insight: MemeInsight) => void;
  onPressLike: (insight: MemeInsight) => void;
  onPressShare: (insight: MemeInsight) => void;
  isHideLikeAndUnlike: boolean;
}

const screenWidth = Dimensions.get('window').width - 64;
const GAP = 12;
const CARD_WIDTH = (screenWidth - GAP * 2) / 3;
const CARD_HEIGHT = 140;

const SeeAllCard = memo(
  ({ profiles, onPress }: { profiles: Profile[]; onPress: () => void }) => {
    return (
      <Pressable style={styles.seeAllCard} onPress={onPress}>
        <View style={styles.seeAllGrid}>
          {profiles.slice(0, 4).map((p) => (
            <FastImage
              key={p.userId}
              source={{ uri: p.profilePhotoUrl }}
              style={styles.miniPhoto}
            />
          ))}
        </View>
        <StyledText style={styles.seeAllText} variant="c1-m">
          See all profiles
        </StyledText>
      </Pressable>
    );
  }
);

const ProfileSection = ({
  totalCount,
  title,
  profiles,
  onPressProfile,
  onPressInsight,
  insight,
  index,
  bgGradient = DEFAULT_BG_GRADIENT,
  onPressLike,
  onPressUnlike,
  onPressSeeAll,
  onPressShare,
  isHideLikeAndUnlike,
}: Props) => {
  const isEmpty = profiles.length === 0;
  const { displayProfiles, showSeeAll } = useMemo(() => {
    const hasMoreThanSix = totalCount > 6 || profiles.length > 6;
    return {
      displayProfiles: hasMoreThanSix
        ? profiles.slice(0, 5)
        : profiles.slice(0, 6),
      showSeeAll: hasMoreThanSix,
    };
  }, [profiles, totalCount]);

  const handleSeeAllPress = useCallback(() => {
    onPressSeeAll();
  }, [onPressSeeAll]);
  const showNewBadge = useMemo(() => {
    return true;
    //TODO: get boolean from BF
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={bgGradient as [string, string, ...string[]]}
        style={styles.bgGradient}
      />
      {insight?.graphic ? (
        <FastImage
          resizeMode="contain"
          source={{ uri: insight.graphic }}
          style={styles.graphicIcon}
        />
      ) : null}
      <GradientText
        fontFamily={GTMaruFont.Medium}
        fontSize={28}
        gradientColors={GRADIENT_COLORS}
        style={styles.gradientText}
        variant={'h-ultra'}
      >
        {`0${index + 1}`}
      </GradientText>
      {showNewBadge ? (
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/common/new-badge.webp')}
          style={styles.newTag}
        />
      ) : null}
      {insight ? (
        <View style={styles.insightContentContainer}>
          <View style={styles.shareWrap}>
            <Pressable
              style={styles.shareButton}
              onPress={() => onPressShare(insight)}
            >
              <ShareIcon color={colors.background.tidalGreen} size={14} />
              <StyledText style={styles.shareText} variant="b2-m">
                Share
              </StyledText>
            </Pressable>
          </View>
          <MatchMakerInsightCard
            insight={insight}
            isHideLikeAndUnlike={isHideLikeAndUnlike}
            onPress={onPressInsight}
            onPressLike={onPressLike}
            onPressUnlike={onPressUnlike}
          />
        </View>
      ) : null}
      {!isEmpty ? (
        <>
          <View style={styles.vibeSectionHeader}>
            <MatchMakerIcon
              color={colors.primary.blueShadesBlue_10}
              fillColor={colors.common.transparent}
              size={16}
            />
            <StyledText style={styles.vibeText} variant="b2-m">
              {title}
            </StyledText>
          </View>
          <View style={styles.gridContainer}>
            {displayProfiles.map((profile) => (
              <ProfileCard
                key={profile.userId}
                profile={profile}
                onPress={onPressProfile}
              />
            ))}
            {showSeeAll ? (
              <SeeAllCard
                profiles={profiles.slice(5)}
                onPress={handleSeeAllPress}
              />
            ) : null}
          </View>
        </>
      ) : (
        <View style={styles.emptyStateContainer}>
          <SearchIcon color={colors.typography.onyx} size={12} />
          <StyledText style={styles.emptyStateText} variant="c1-m">
            No one yet. Riya checks every day.
          </StyledText>
        </View>
      )}
    </View>
  );
};

const seeAllCardBg = '#05141F';
const seeAllCardBorder = '#093B5D';
const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  container: {
    backgroundColor: colors.common.black_30,
    borderRadius: 20,
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingBottom: 12,
    paddingHorizontal: 12,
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
  gradientText: { alignSelf: 'flex-end', height: 36, width: 40 },
  graphicIcon: {
    height: 36,
    left: 20,
    position: 'absolute',
    top: 10,
    width: 46,
    zIndex: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  insightContentContainer: {
    paddingBottom: 34,
  },
  miniPhoto: {
    borderRadius: 6,
    height: 36,
    width: (CARD_WIDTH - 28) / 2,
  },
  newTag: {
    height: 12,
    position: 'absolute',
    right: 20,
    top: 0,
    width: 28,
    zIndex: 2,
  },
  seeAllCard: {
    alignItems: 'center',
    backgroundColor: seeAllCardBg,
    borderColor: seeAllCardBorder,
    borderRadius: borderRadii.md,
    borderWidth: 1.5,
    gap: 12,
    height: CARD_HEIGHT,
    padding: 8,
    width: CARD_WIDTH,
  },
  seeAllGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    rowGap: 6,
  },
  seeAllText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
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
  vibeSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
    paddingTop: 24,
  },
  vibeText: { color: colors.common.white },
});

export default memo(ProfileSection);
