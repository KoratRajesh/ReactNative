import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  useFetchAvailableItems,
  usePaginatedMemeInsightsQuery,
  usePendingMatches,
  useProfileBoostQuery,
  useShortcutConfigInfo,
  useToPokeProfiles,
  useUserDetailsQuery,
} from '@hooks';
import { ReviewState } from '@types';
import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MatchWidget from '../MatchWidget';
import LockedInsightsWidget from '../LockedInsightsWidget';
import BoostProfileWidget from '../BoostProfileWidget';
import ShortcutWidget from '../ShortcutWidget';
import { PokeHeader } from '../../../SchmoozedYouMatches/SchmoozedYouScreen';

interface Props {
  u2PokesCount: number;
  memeSwipeCount: number;
  onPokeHeaderPress: () => void;
  onPressInsightWidget: () => void;
  onPressBoostProfileWidget: () => void;
  onPressShortcutWidget: () => void;
}

const FeedHeaderWidget = ({
  u2PokesCount,
  memeSwipeCount,
  onPokeHeaderPress,
  onPressInsightWidget,
  onPressBoostProfileWidget,
  onPressShortcutWidget,
  onWidgetVisible,
}: Props & { onWidgetVisible?: (visible: boolean) => void }) => {
  const [hidePokeHeader, setHidePokeHeader] = useState(false);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );

  // ---- Logic from MatchWidget ---- //
  const { data: profileReviewState } = useUserDetailsQuery({
    select: (data) => data.reviewState,
  });
  const hasBlockedMatchSuggestions =
    profileReviewState === ReviewState.Challenged ||
    profileReviewState === ReviewState.Rejected ||
    profileReviewState === ReviewState.UnderReview;

  const { data: widgetState, isFetching: isMatchFetching } = usePendingMatches({
    select: (data) => data.matchWidget,
  });

  const showMatchWidget =
    !hasBlockedMatchSuggestions &&
    !isMatchFetching &&
    !!widgetState?.widgetDetails.showProgressBar;

  // ---- Logic from LockedInsightsWidget ---- //
  const { data: widgetDetails } = usePendingMatches({
    select: (data) => data.matchWidget,
  });
  const { data: insightsData } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lastPage = insightsData?.pages?.length
    ? insightsData.pages[insightsData.pages.length - 1]
    : undefined;

  const showLockedInsightsWidget =
    (lastPage?.remainingSwipeCount != null ||
      (lastPage?.remainingSwipeCount ?? 0) === 0) &&
    !widgetDetails?.showWidget;

  // ---- Logic from BoostProfileWidget ---- //
  const { data: userDetails } = useUserDetailsQuery({});
  const souldBeMaleAndMatchWithFemaleOnly =
    userDetails?.gender === 'Male' &&
    userDetails?.matchWithGenders?.includes('Female') &&
    userDetails?.matchWithGenders?.length === 1;

  const { eligiblePlans } = useShortcutConfigInfo();
  const isShortcutAvailable = useMemo(
    () => eligiblePlans.length > 0,
    [eligiblePlans.length]
  );
  const { data: availableItems } = useFetchAvailableItems();
  const isShortcutPurchased = useMemo(
    () => (availableItems?.itemsAvailable?.shortcutProfile ?? 0) > 0,
    [availableItems?.itemsAvailable?.shortcutProfile]
  );
  const { data: profileBoostData } = useProfileBoostQuery();
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();

  const isIsnsightVisible =
    !lastPage?.remainingSwipeCount && lastPage?.remainingSwipeCount != 0;

  const isBoostNotVisible =
    !isIsnsightVisible ||
    isProfileBoostActive ||
    widgetDetails?.showWidget ||
    (isShortcutAvailable && !isShortcutPurchased);

  const showBoostWidget =
    !isBoostNotVisible && souldBeMaleAndMatchWithFemaleOnly;

  // ---- Logic from ShortcutWidget ---- //
  const isShortcutNotVisible =
    (lastPage?.remainingSwipeCount != null &&
      lastPage.remainingSwipeCount >= 0) ||
    widgetDetails?.showWidget;

  const showShortcutWidget =
    isShortcutAvailable && !isShortcutPurchased && !isShortcutNotVisible;

  // ---- Logic from PokeHeader ---- //
  const showPokeHeader = !hidePokeHeader && (pokeProfiles?.length ?? 0) > 0;

  // ---- Priority Selection ---- //
  const activeWidget = useMemo(() => {
    if (showPokeHeader) return 'POKE';
    if (showMatchWidget) return 'MATCH';
    if (showLockedInsightsWidget) return 'LOCKED';
    if (showBoostWidget) return 'BOOST';
    if (showShortcutWidget) return 'SHORTCUT';
    return null;
  }, [
    showPokeHeader,
    showMatchWidget,
    showLockedInsightsWidget,
    showBoostWidget,
    showShortcutWidget,
  ]);

  const [displayedWidget, setDisplayedWidget] = useState<string | null>(null);
  const onPressPokeHeader = () => {
    onPokeHeaderPress();
    setHidePokeHeader(true);
  };

  useEffect(() => {
    if (activeWidget) {
      setDisplayedWidget(activeWidget);
    }
    onWidgetVisible?.(!!activeWidget);
  }, [activeWidget, onWidgetVisible]);

  if (!displayedWidget) return null;

  return (
    <View style={{ flex: 1 }}>
      {displayedWidget === 'POKE' && (
        <PokeHeader
          source="meme-swipe"
          u2_pokes_count={u2PokesCount}
          onPress={onPressPokeHeader}
        />
      )}
      {displayedWidget === 'MATCH' && (
        <MatchWidgetVisibilityDetector>
          <MatchWidget memeSwipeCount={memeSwipeCount} />
        </MatchWidgetVisibilityDetector>
      )}
      {displayedWidget === 'LOCKED' && (
        <LockedInsightsWidget onPress={onPressInsightWidget} />
      )}
      {displayedWidget === 'BOOST' && (
        <BoostProfileWidget
          onPressBoostProfileWidget={onPressBoostProfileWidget}
        />
      )}
      {displayedWidget === 'SHORTCUT' && (
        <ShortcutWidget onPressShortcutWidget={onPressShortcutWidget} />
      )}
    </View>
  );
};

export default FeedHeaderWidget;
