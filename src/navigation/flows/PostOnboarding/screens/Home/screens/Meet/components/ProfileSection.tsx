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

const GRADIENT_COLORS = ['#273A47', '#736E64'];

const IMAGES = {
  COACH: require('@images/chat-screen/dating-coach.webp'),
};

interface Props {
  totalCount: number;
  title: string;
  profiles: Profile[];
  onPressProfile: (profile: Profile) => void;
  onProfileVisible: (id: number) => void;
  onPressInsight: () => void;
  insight?: MemeInsight | null;
  bgGradient?: string[];
  index: number;
  isCarousel?: boolean;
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
  bgGradient = ['#313F36', '#000000'],
  isCarousel,
}: Props) => {
  const keyExtractor = useCallback(
    (item: Profile) => item.firstName.toString() + item.userId,
    []
  );

  const isEmpty = isCarousel ?? profiles.length === 0;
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
    onPressProfile(profiles[5]);
  }, [onPressProfile, profiles]);

  const gradient = useMemo(
    () => insight?.gradient ?? GRADIENT_COLORS,
    [insight?.gradient]
  );

  return (
    <View style={[styles.container, isCarousel && styles.carouselCard]}>
      <LinearGradient colors={bgGradient} style={styles.bgGradient} />
      <FastImage
        resizeMode="contain"
        source={{ uri: insight?.graphic ?? '' }}
        style={styles.graphicIcon}
      />
      <GradientText
        fontFamily={GTMaruFont.Medium}
        fontSize={28}
        gradientColors={GRADIENT_COLORS}
        style={styles.gradientText}
        variant={'h-ultra'}
      >
        {`0${index + 1}`}
      </GradientText>
      <View style={{ paddingBottom: 34 }}>
        <View style={styles.shareWrap}>
          <Pressable style={styles.shareButton}>
            <ShareIcon color={colors.background.tidalGreen} size={14} />
            <StyledText style={styles.shareText} variant="b2-m">
              Share
            </StyledText>
          </Pressable>
        </View>
        <Pressable style={styles.insightWrap} onPress={onPressInsight}>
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
            numberOfLines={isCarousel ? 4 : 3}
            style={styles.insightText}
            variant="b2-m"
          >
            {insight?.insightText ?? ''}
          </StyledText>
        </Pressable>
      </View>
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
                key={keyExtractor(profile)}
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
  carouselCard: {
    marginHorizontal: dimensions[2],
    width: Dimensions.get('window').width * 0.8,
  },
  chatHeaderContainer: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  chatSectionBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  coachImage: { aspectRatio: 1, height: 16 },
  coachText: { color: colors.typography.tDisabled },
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
  miniPhoto: {
    borderRadius: 6,
    height: 36,
    width: (CARD_WIDTH - 28) / 2,
  },
  patternImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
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
