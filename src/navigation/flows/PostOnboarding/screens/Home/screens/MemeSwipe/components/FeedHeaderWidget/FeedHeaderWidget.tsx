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
import { BlurView } from 'expo-blur';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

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

  const isInsightRevealed =
    !lastPage?.remainingSwipeCount && lastPage?.remainingSwipeCount != 0;

  const showLockedInsightsWidget =
    !isInsightRevealed && !widgetDetails?.showWidget;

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

  const showBoostWidget =
    isInsightRevealed &&
    !isProfileBoostActive &&
    !widgetDetails?.showWidget &&
    !(isShortcutAvailable && !isShortcutPurchased) &&
    souldBeMaleAndMatchWithFemaleOnly;

  // ---- Logic from ShortcutWidget ---- //
  const isShortcutNotVisible =
    (lastPage?.remainingSwipeCount != null &&
      lastPage.remainingSwipeCount >= 0) ||
    widgetDetails?.showWidget;

  const showShortcutWidget =
    isShortcutAvailable && !isShortcutPurchased && !isShortcutNotVisible;

  // ---- Logic from PokeHeader ---- //
  const showPokeHeader = !hidePokeHeader && (pokeProfiles?.length ?? 0) > 0;

  const isAnyWidgetVisible =
    showPokeHeader ||
    showMatchWidget ||
    showLockedInsightsWidget ||
    showBoostWidget ||
    showShortcutWidget;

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
  const blurOpacityAnim = useRef(new Animated.Value(0)).current;
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const triggerTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const undoInfo = useUndoProfileQuery({});
  const undoProfile = undoInfo?.pendingMatch;
  const undoVariant = undoInfo?.userVariant ?? 'A';
  const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;

  const onPressUndo = useCallback(() => {
    if (undoProfile) {
      if (undoVariant === 'B' && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source: 'Meme Card',
          },
        });
        return;
      }
      navigation.navigate('MatchSuggestion', {
        type: 'pending',
        parent: 'meme-swipe',
        undoFrom: 'meme-swipe',
        undoProfile: undoProfile,
      });
    }
  }, [navigation, totalUndosLeft, undoProfile, undoVariant]);

  const slideAnim = useRef(new Animated.Value(70)).current;
  const hideUndoWidget = useCallback(() => {
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    Animated.parallel([
      Animated.timing(undoSlideAnim, {
        toValue: screenWidth,
        duration: 400,
        useNativeDriver: false,
      }),
      Animated.timing(blurOpacityAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: false,
      }),
    ]).start(() => {
      setShowUndo(false);
      slideAnim.setValue(70);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });
  }, [screenWidth, slideAnim, undoSlideAnim, blurOpacityAnim]);

  const showMiniUndoWidget = useCallback(() => {
    console.log('showMiniUndoWidget');
    slideAnim.setValue(70);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [slideAnim]);

  const animatedUndoStyle = useMemo(
    () => ({
      width: slideAnim.interpolate({
        inputRange: [0, 70],
        outputRange: [isAnyWidgetVisible ? 70 : screenWidth - 16, 0],
      }),
      transform: [{ translateX: slideAnim }],
      overflow: 'hidden' as const,
    }),
    [isAnyWidgetVisible, screenWidth, slideAnim]
  );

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
        if (gestureState.dx > screenWidth * 0.2 || gestureState.vx > 0.5) {
          hideUndoWidget();
        } else {
          Animated.spring(undoSlideAnim, {
            toValue: 0,
            useNativeDriver: false,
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
    blurOpacityAnim.setValue(0);
    setShowUndo(true);
    Animated.parallel([
      Animated.timing(undoSlideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: false,
      }),
      Animated.timing(blurOpacityAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: false,
      }),
    ]).start(() => {
      undoTimeoutRef.current = setTimeout(() => {
        hideUndoWidget();
      }, 2000);
    });
  }, [screenWidth, undoSlideAnim, hideUndoWidget, blurOpacityAnim]);

  const isFocused = useIsFocused();
  const shownAnimation = useRef(false);
  useEffect(() => {
    if (!isFocused || !undoProfile || shownAnimation.current) return;
    if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);
    triggerTimeoutRef.current = setTimeout(() => {
      const today = new Date().toDateString();
      const lastTriggerDate = primitiveStorage.getString(
        MetaInfoStorageKeys.UndoTriggerDate
      );
      let triggerCount =
        primitiveStorage.getNumber(MetaInfoStorageKeys.UndoTriggerCount) ?? 0;
      if (lastTriggerDate !== today) {
        triggerCount = 0;
        primitiveStorage.set(MetaInfoStorageKeys.UndoTriggerDate, today);
      }

      if (triggerCount < 2 && isAnyWidgetVisible) {
        triggerUndoAnimation();
        primitiveStorage.set(
          MetaInfoStorageKeys.UndoTriggerCount,
          triggerCount + 1
        );
      } else {
        showMiniUndoWidget();
      }
      shownAnimation.current = true;
    }, 500);
    return () => {
      if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);
    };
  }, [
    isAnyWidgetVisible,
    isFocused,
    triggerUndoAnimation,
    undoProfile,
    showMiniUndoWidget,
  ]);

  return (
    <View style={[styles.wrapper, { gap: isAnyWidgetVisible ? 4 : 0 }]}>
      <View
        style={{
          flex: 1,
          minHeight: undoProfile || isAnyWidgetVisible ? 62 : 0,
        }}
      >
        {showPokeHeader ? (
          <PokeHeader
            is_ai_match_search_eligible={userDetails?.gender === 'Female'}
            source="meme-swipe"
            u2_pokes_count={u2PokesCount}
            onPress={onPokeHeaderPress}
          />
        ) : (
          <>
            {showMatchWidget ? (
              <MatchWidgetVisibilityDetector>
                <MatchWidget memeSwipeCount={memeSwipeCount} />
              </MatchWidgetVisibilityDetector>
            ) : null}
            <LockedInsightsWidget onPress={onPressInsightWidget} />
            <BoostProfileWidget
              onPressBoostProfileWidget={onPressBoostProfileWidget}
            />
            <ShortcutWidget onPressShortcutWidget={onPressShortcutWidget} />
          </>
        )}
        {undoProfile && showUndo ? (
          <Animated.View
            style={[styles.blurViewWrap, { opacity: blurOpacityAnim }]}
          >
            <BlurView
              experimentalBlurMethod="dimezisBlurView"
              intensity={10}
              style={styles.blurView}
              tint="light"
            />
          </Animated.View>
        ) : null}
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
            isShowFullWidget={false}
            name={undoProfile?.otherUserProfile?.firstName ?? ''}
            showUndoWidget={false}
            style={styles.undoWidget}
            undos={totalUndosLeft}
            variant={undoVariant}
            photoUrl={
              undoProfile?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''
            }
            onPressUndo={onPressUndo}
          />
        </Animated.View>
      ) : null}
      {undoProfile && !showUndo ? (
        <Animated.View style={[animatedUndoStyle, styles.fullWidthWidget]}>
          <UndoSnoozeWidget
            showUndoWidget
            isShowFullWidget={!isAnyWidgetVisible}
            name={undoProfile?.otherUserProfile?.firstName ?? ''}
            undos={totalUndosLeft}
            variant={undoVariant}
            photoUrl={
              undoProfile?.otherUserProfile?.userMedia[0]?.photoUrl ?? ''
            }
            onPressUndo={onPressUndo}
          />
        </Animated.View>
      ) : null}
    </View>
  );
};

export default FeedHeaderWidget;
