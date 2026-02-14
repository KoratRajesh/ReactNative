import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import {
  HighlightedText,
  ProgressBar,
  StyledText,
  UndoIcon,
} from '@components';
import { colors, ICON_MAP } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import {
  usePaginatedMemeInsightsQuery,
  usePendingMatches,
  useProfileBoostQuery,
  useToPokeProfiles,
  useUndoProfileQuery,
  useUserDetailsQuery,
  useFetchAvailableItems,
  useMatchEquationQuery,
} from '@hooks';
import { ReviewState } from '@types';
import { useCalculateSyGrid } from '../../../SchmoozedYouMatches/hooks';
import { MemeSwipeCountManager } from '@managers';
import { getFetchMatchPercent } from '@utils';
import { ProductNugdeProps } from './types';

const UNDO_COUNTDOWN = 8;

const FeedHeaderWidgetV2 = () => {
  const { data: userDetails } = useUserDetailsQuery({});
  const { sections: syGrid } = useCalculateSyGrid();
  const { data: pokeProfilesData } = useToPokeProfiles();
  const { data: widgetDetails } = usePendingMatches({
    select: (data) => data.matchWidget,
  });
  const { data: insightsData } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  useProfileBoostQuery();
  const undoInfo = useUndoProfileQuery({});
  useFetchAvailableItems();
  const { data: matchEquationData } = useMatchEquationQuery();

  useEffect(() => {
    const { showProgressBar, progressBarState } =
      widgetDetails?.widgetDetails ?? {};
    if (
      showProgressBar &&
      (progressBarState?.memeSwipes ?? 0) > MemeSwipeCountManager.swipeCount
    ) {
      MemeSwipeCountManager.initialize(progressBarState?.memeSwipes ?? 0);
    }
  }, [widgetDetails]);

  const reviewState = userDetails?.reviewState;
  const hasBlockedMatchSuggestions =
    reviewState === ReviewState.Challenged ||
    reviewState === ReviewState.Rejected ||
    reviewState === ReviewState.UnderReview;

  const u2PokesCount = useMemo(() => {
    return syGrid?.find((item) => item.title === 'POKE')?.data?.length ?? 0;
  }, [syGrid]);

  const pokeProfiles = pokeProfilesData?.suggestions ?? [];
  const pokeProfile = pokeProfiles[0];

  const lastPage = insightsData?.pages?.[insightsData.pages.length - 1];
  const remainingSwipeCount = lastPage?.remainingSwipeCount ?? 0;
  const isInsightRevealed =
    !lastPage?.remainingSwipeCount && lastPage?.remainingSwipeCount !== 0;

  const undoProfile = undoInfo?.pendingMatch;

  // Priority Logic (P1 > P2 > P3 > P4 > P5 > P6 > P7)
  const activeWidget = useMemo(() => {
    // P1: Fix Profile (using MatchWidget logic)
    const showMatchWidget =
      !hasBlockedMatchSuggestions &&
      !!widgetDetails?.widgetDetails?.showProgressBar;

    if (hasBlockedMatchSuggestions || showMatchWidget) {
      return {
        type: 'FIX_PROFILE' as const,
        count: getFetchMatchPercent(
          MemeSwipeCountManager.swipeCount,
          matchEquationData?.equation ?? [10, 10]
        ),
        photoUrl:
          widgetDetails?.widgetDetails.progressBarState?.widgetUserPhotos?.[0],
      };
    }

    // P3: Poke
    if (u2PokesCount > 0 || pokeProfiles.length > 0) {
      return {
        type: 'POKE' as const,
        user2:
          u2PokesCount > 0
            ? undefined
            : pokeProfile?.otherUserProfile?.firstName,
        photoUrl:
          u2PokesCount > 0
            ? undefined
            : pokeProfile?.otherUserProfile?.userMedia[0]?.photoUrl,
        count: u2PokesCount,
      };
    }

    // P4: Schmooze Insight
    if (!isInsightRevealed && !widgetDetails?.showWidget) {
      return { type: 'INSIGHT' as const, count: remainingSwipeCount };
    }

    // P5: Undo
    if (undoProfile) {
      return {
        type: 'UNDO' as const,
        name: undoProfile.otherUserProfile.firstName,
        photoUrl: undoProfile.otherUserProfile.userMedia[0].photoUrl,
      };
    }

    // P6: Ask for Religion
    if (!userDetails?.religiousBelief) {
      return { type: 'RELIGIOUS_BELIEFS' as const };
    }

    // P2: AI Search (Always available fallback)
    return { type: 'PEOPLE_FINDER' as const };
  }, [
    hasBlockedMatchSuggestions,
    widgetDetails?.widgetDetails?.showProgressBar,
    widgetDetails?.widgetDetails.progressBarState?.widgetUserPhotos,
    widgetDetails?.showWidget,
    u2PokesCount,
    pokeProfiles.length,
    isInsightRevealed,
    undoProfile,
    userDetails?.religiousBelief,
    matchEquationData?.equation,
    pokeProfile?.otherUserProfile?.firstName,
    pokeProfile?.otherUserProfile?.userMedia,
    remainingSwipeCount,
  ]);

  if (hasBlockedMatchSuggestions) return null;

  return (
    <View>
      <ProductNugdeWidget {...activeWidget} />
    </View>
  );
};

const ProductNugdeWidget = ({
  type,
  user2,
  name: nameProp,
  photoUrl: photoUrlProp,
  count,
  descriptionOverride,
}: ProductNugdeProps) => {
  const navigation = useNavigation<NavigationProp>();
  const [timeLeft, setTimeLeft] = useState(UNDO_COUNTDOWN);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const newValue = prev - 0.1;
        if (newValue <= 0) {
          clearInterval(timer);
          return 0;
        }
        return newValue;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const title = useMemo(() => {
    switch (type) {
      case 'UNDO':
        return `💙 UNDO SNOOZE`;
      case 'SHORTCUT':
        return `⏩ SHORTCUT`;
      case 'POKE':
        return count && count > 0 ? `👉 RECEIVED POKE` : `👉 POKE HER`;
      case 'BOOST':
        return `🚀 PROFILE BOOST`;
      case 'PEOPLE_FINDER':
        return `🔎 PEOPLE FINDER`;
      case 'INTEREST':
        return `🏃🏻‍♂️ ADD INTERESTS`;
      case 'RELIGIOUS_BELIEFS':
        return `🙂 ADD RELIGIOUS BELIEFS`;
      case 'INSIGHT':
        return `SCHMOOZE PERSONALITY`;
      case 'FIX_PROFILE':
        return `🩵 SEE YOUR FIRST PROFILE`;
      default:
        return ``;
    }
  }, [count, type]);

  const name = nameProp || 'Rajesh';

  const defaultPhotoUrl =
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/excited-doge.webp';
  const photoUrl = photoUrlProp || defaultPhotoUrl;

  const description = useMemo(() => {
    if (descriptionOverride) return descriptionOverride;
    switch (type) {
      case 'UNDO':
        return `Snoozed by mistake? Undo the snooze and see ${name} again.`;
      case 'SHORTCUT':
        return `Skip memes. See profiles directly with shortcut`;
      case 'POKE':
        return count && count > 0
          ? `Somebody poked you! Check it out.`
          : `${user2 ?? 'Someone'} viewed your profile but didn't react.`;
      case 'BOOST':
        return `Boost your profile to increase your chances of likes`;
      case 'PEOPLE_FINDER':
        return `Find someone who meets every standard you set`;
      case 'INTEREST':
        return `People discover profiles through interests. Add yours.`;
      case 'RELIGIOUS_BELIEFS':
        return `Add your beliefs to get better-aligned matches`;
      case 'INSIGHT':
        return count && count <= 9
          ? `Just a few more memes to get your insight`
          : `Every swipe brings you closer to a unique insight`;
      case 'FIX_PROFILE':
        return `Swipe right and left to help us understand`;
      default:
        return '';
    }
  }, [type, descriptionOverride, name, user2, count]);

  const handlePress = () => {
    switch (type) {
      case 'POKE':
        navigation.navigate('SchmoozedYou');
        break;
      case 'PEOPLE_FINDER':
        navigation.navigate('AISchmoozedYouSearch', {
          source: 'GLOBAL',
          sourceForEvent: 'Meme Swipe',
        });
        break;
      case 'BOOST':
      case 'FIX_PROFILE':
      case 'INTEREST':
      case 'RELIGIOUS_BELIEFS':
        navigation.navigate('UserProfile', {
          screen: 'UserProfileOverview',
          params: type === 'BOOST' ? { openBoostProfile: true } : {},
        });
        break;
      case 'UNDO':
      case 'INSIGHT':
      default:
        break;
    }
  };

  const progressBarStyle = [
    styles.progressBarContainer,
    type === 'UNDO' ? styles.progressBarBottom : styles.progressBarTop,
  ];

  const progress =
    type === 'UNDO'
      ? (timeLeft / UNDO_COUNTDOWN) * 100
      : type === 'FIX_PROFILE'
      ? count ?? 0
      : 100 - (count ?? 0);

  return (
    <Pressable style={styles.wrapper} onPress={handlePress}>
      {(type === 'INSIGHT' || type === 'FIX_PROFILE' || type === 'UNDO') && (
        <View style={progressBarStyle}>
          <ProgressBar
            backgroundColor={colors.divider.dividerWhiteDiv}
            progress={progress}
            variant="xs"
          />
        </View>
      )}
      {type === 'FIX_PROFILE' || type === 'INSIGHT' ? (
        <View style={styles.insightWrap}>
          <StyledText style={styles.insightText} variant="c1-m">
            {title}
          </StyledText>
          <HighlightedText
            exactMatch
            color={colors.primary.yaleBlue}
            colorVariant="b2-m"
            coloredWords={[name]}
            normalColor={colors.typography.vampireBlack}
            style={styles.infoText}
            text={description}
            variant="b2-m"
          />
        </View>
      ) : (
        <View style={styles.titleViewWrap}>
          <View style={styles.titleWrap}>
            <LinearGradient
              colors={['#BDE3FC', '#EDF6FF']}
              end={{ x: 1, y: 0 }}
              start={{ x: 0, y: 0 }}
              style={[styles.bgGradient, styles.gradientWidth]}
            />
            <StyledText style={styles.title} variant="c1-m">
              {title}
            </StyledText>
          </View>
          <HighlightedText
            exactMatch
            color={colors.primary.yaleBlue}
            colorVariant="b2-m"
            coloredWords={[name]}
            normalColor={colors.typography.vampireBlack}
            style={styles.infoText}
            text={description}
            variant="b2-m"
          />
        </View>
      )}
      <WidgetIcon photoUrl={photoUrl} type={type} />
    </Pressable>
  );
};

// Widget Icon Component
const WidgetIcon = ({
  photoUrl,
  type,
}: {
  photoUrl: string;
  type: ProductNugdeProps['type'];
}) => {
  switch (type) {
    case 'SHORTCUT':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/shortcut-widget.webp')}
            style={styles.shortcutIcon}
          />
        </View>
      );
    case 'INTEREST':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/intrests-card.webp')}
            style={styles.interestIcon}
          />
        </View>
      );
    case 'FIX_PROFILE':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            blurRadius={40}
            source={{ uri: photoUrl }}
            style={styles.fixProfileImage}
          />
        </View>
      );
    case 'RELIGIOUS_BELIEFS':
      return (
        <View style={styles.imageWrap}>
          <View style={styles.religiousBeliefsContainer}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/user-profile/religious-beliefs.webp')}
              style={styles.religiousBeliefsIcon}
            />
          </View>
        </View>
      );
    case 'PEOPLE_FINDER':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="contain"
            source={ICON_MAP.U1_AI_SEARCH_REVEAL}
            style={styles.peopleFinderIcon}
          />
        </View>
      );
    case 'POKE':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: photoUrl }}
            style={styles.image}
          />
          <View style={styles.iconWrap}>
            <FastImage
              resizeMode="contain"
              source={require('@images/poke/circularPoke.webp')}
              style={styles.pokeIcon}
            />
          </View>
        </View>
      );
    case 'BOOST':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/profile-boost/profile-boost-icon.webp')}
            style={styles.boostIcon}
          />
        </View>
      );
    case 'INSIGHT':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/meme-personality-insights/insights-body.webp')}
            style={styles.insightIcon}
          />
        </View>
      );
    case 'UNDO':
    default:
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: photoUrl }}
            style={styles.image}
          />
          <View style={styles.undoIconWrap}>
            <UndoIcon color={colors.background.arcticBlue} size={12} />
          </View>
        </View>
      );
  }
};

export default FeedHeaderWidgetV2;
