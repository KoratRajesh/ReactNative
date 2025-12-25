import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchAvailableItems,
  usePaginatedMemeInsightsQuery,
  usePendingMatches,
  useProfileBoostQuery,
  useShortcutConfigInfo,
  useToPokeProfiles,
  useUndoProfileQuery,
  useUserDetailsQuery,
} from '@hooks';
import { ReviewState } from '@types';
import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MatchWidget from '../MatchWidget';
import LockedInsightsWidget from '../LockedInsightsWidget';
import BoostProfileWidget from '../BoostProfileWidget';
import ShortcutWidget from '../ShortcutWidget';
import { PokeHeader } from '../../../SchmoozedYouMatches/SchmoozedYouScreen';
import { Animated, Dimensions, PanResponder, View } from 'react-native';
import UndoSnoozeWidget from '../UndoSnoozeWidget';
import styles from './styles';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';

interface Props {
  u2PokesCount: number;
  memeSwipeCount: number;
  onPressInsightWidget: () => void;
  onPressShortcutWidget: () => void;
}

const FeedHeaderWidget = ({
  u2PokesCount,
  memeSwipeCount,
  onPressInsightWidget,
  onPressShortcutWidget,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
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

  const { data: widgetState } = usePendingMatches({
    select: (data) => data.matchWidget,
  });

  const showMatchWidget =
    !hasBlockedMatchSuggestions && !!widgetState?.widgetDetails.showProgressBar;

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

  // Use activeWidget directly instead of synced state to avoid update delays
  const displayedWidget = activeWidget;

  const onPokeHeaderPress = useCallback(() => {
    setHidePokeHeader(true);
    navigation.navigate('SchmoozedYou');
  }, [navigation]);

  const onPressBoostProfileWidget = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ProfileBoostWidget,
      eventName: 'Clicked CTA',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: {
        openBoostProfile: true,
      },
    });
  }, [navigation]);

  const [showUndo, setShowUndo] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const undoSlideAnim = useRef(new Animated.Value(screenWidth)).current;
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { data: undoProfile } = useUndoProfileQuery({ flow: 'PENDING_MATCH' });

  const onPressUndo = useCallback(() => {
    if (undoProfile) {
      navigation.navigate('UndoMatch', {
        type: 'pending',
        parent: 'meme-swipe',
        undoProfile: undoProfile,
      });
    }
  }, [navigation, undoProfile]);

  const hideUndoWidget = useCallback(() => {
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    Animated.timing(undoSlideAnim, {
      toValue: screenWidth,
      duration: 400,
      useNativeDriver: true,
    }).start(() => setShowUndo(false));
  }, [screenWidth, undoSlideAnim]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx > 0) {
          undoSlideAnim.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > screenWidth * 0.5) {
          hideUndoWidget();
        } else {
          Animated.spring(undoSlideAnim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const triggerUndoAnimation = useCallback(() => {
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    undoSlideAnim.setValue(screenWidth);
    setShowUndo(true);
    Animated.timing(undoSlideAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start(() => {
      undoTimeoutRef.current = setTimeout(() => {
        hideUndoWidget();
      }, 4000);
    });
  }, [screenWidth, undoSlideAnim, hideUndoWidget]);

  const isFocused = useIsFocused();
  useEffect(() => {
    if (isFocused && undoProfile) {
      triggerUndoAnimation();
    }
  }, [isFocused, triggerUndoAnimation, undoProfile]);

  return (
    <View style={styles.wrapper}>
      <View style={{ flex: 1 }}>
        {displayedWidget === 'POKE' && (
          <PokeHeader
            source="meme-swipe"
            u2_pokes_count={u2PokesCount}
            onPress={onPokeHeaderPress}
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
      {undoProfile && showUndo ? (
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.undoWrap,
            { transform: [{ translateX: undoSlideAnim }] },
          ]}
        >
          <UndoSnoozeWidget
            isHeaderVisible={!activeWidget}
            name={undoProfile?.otherUserProfile?.firstName ?? ''}
            showUndoWidget={false}
            style={styles.undoWidget}
            photoUrl={
              undoProfile?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''
            }
            onPressUndo={onPressUndo}
          />
        </Animated.View>
      ) : null}
      {undoProfile && !showUndo ? (
        <UndoSnoozeWidget
          showUndoWidget
          isHeaderVisible={!activeWidget}
          name={undoProfile?.otherUserProfile?.firstName ?? ''}
          photoUrl={undoProfile?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''}
          onPressUndo={onPressUndo}
        />
      ) : null}
    </View>
  );
};

export default FeedHeaderWidget;
