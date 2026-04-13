import { useCallback, useEffect, useMemo, useRef, useState, memo } from 'react';
import { Pressable, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
  cancelAnimation,
} from 'react-native-reanimated';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import {
  BottomSheetRef,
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
  useToPokeProfiles,
  useUndoProfileQuery,
  useUserDetailsQuery,
  useMatchEquationQuery,
  useFetchAvailableItems,
  useShortcutConfigInfo,
  useProfileBoostQuery,
  usePaginatedShortcutMatchQuery,
  useOracleCuratedForYouQuery,
} from '@hooks';
import { useCalculateSyGrid } from '../../../SchmoozedYouMatches/hooks';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { getFetchMatchPercent } from '@utils';
import { ProductNugdeProps } from './types';
import LockedInsightsBottomSheet from '../LockedInsightsBottomSheet';
import remoteConfig from '@react-native-firebase/remote-config';
import { useWidgetRotation } from './useWidgetRotation';

const UNDO_COUNTDOWN = 8;
const sessionLoggedWidgetTypes = new Set<string>();
let lastSessionId = '';

const FeedHeaderWidgetV2 = () => {
  const isFocused = useIsFocused();
  const { data: userDetails } = useUserDetailsQuery({});
  const { sections: syGrid } = useCalculateSyGrid();
  const { data: pokeProfilesData } = useToPokeProfiles();
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
  const anyAboutMeData = curatedForYou?.anyAboutMeData ?? false;
  const anyIdealMatchData = curatedForYou?.anyIdealMatchData ?? false;

  const { data: availableItems } = useFetchAvailableItems();
  const { eligiblePlans } = useShortcutConfigInfo();
  const { data: widgetDetails } = usePendingMatches({
    select: (data) => data.matchWidget,
  });
  const { data: insightsData } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const undoInfo = useUndoProfileQuery({});
  const { data: matchEquationData } = useMatchEquationQuery();
  const undoProgress = useSharedValue(100);

  useEffect(() => {
    if (!isFocused) return;
    const { showProgressBar, progressBarState } =
      widgetDetails?.widgetDetails ?? {};
    if (
      showProgressBar &&
      (progressBarState?.memeSwipes ?? 0) > MemeSwipeCountManager.swipeCount
    ) {
      MemeSwipeCountManager.initialize(progressBarState?.memeSwipes ?? 0);
    }
  }, [widgetDetails, isFocused]);

  const u2PokesCount = useMemo(() => {
    return syGrid?.find((item) => item.title === 'POKE')?.data?.length ?? 0;
  }, [syGrid]);
  const firstSyPokeProfile = useMemo(() => {
    return syGrid?.find((item) => item.title === 'POKE')?.data?.[0];
  }, [syGrid]);

  const pokeProfiles = pokeProfilesData?.suggestions ?? [];
  const pokeProfile = pokeProfiles?.[0];

  const lastPage = insightsData?.pages?.[insightsData.pages.length - 1];
  const remainingSwipeCount = lastPage?.remainingSwipeCount ?? 0;
  const isInsightRevealed =
    !lastPage?.remainingSwipeCount && lastPage?.remainingSwipeCount !== 0;

  const undoProfile = useMemo(() => {
    return undoInfo?.pendingMatch;
  }, [undoInfo]);

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const { lastPage: shortcutProfilesLastPage } = useMemo(() => {
    const pages = profilesList?.pages ?? [];
    return { lastPage: pages.length ? pages[pages.length - 1] : undefined };
  }, [profilesList?.pages]);

  const isShortcutMinPostsInteracted = useMemo(() => {
    return shortcutProfilesLastPage?.isShortcutMinPostsInteracted ?? false;
  }, [shortcutProfilesLastPage?.isShortcutMinPostsInteracted]);

  // UNDO widget dismissal
  const [undoDismissed, setUndoDismissed] = useState(false);
  const [lastUndoProfileId, setLastUndoProfileId] = useState<number | null>(
    null
  );

  // Reset dismissal when a new undo profile appears
  useEffect(() => {
    if (!isFocused) return;
    const currentUndoId = undoProfile?.otherUserProfile?.userId;
    if (currentUndoId && currentUndoId !== lastUndoProfileId) {
      setUndoDismissed(false);
      setLastUndoProfileId(currentUndoId);
      undoProgress.value = 100; // Reset progress when new undo profile appears
    }
  }, [undoProfile, lastUndoProfileId, isFocused, undoProgress]);

  const handleUndoExpire = useCallback(() => {
    setUndoDismissed(true);
  }, []);

  const isHaveShortcuts = useMemo(
    () => availableItems?.itemsAvailable?.shortcutProfile ?? 0 > 0,
    [availableItems?.itemsAvailable?.shortcutProfile]
  );
  const isHaveAiSearch = useMemo(
    () => availableItems?.itemsAvailable?.u1AiSearchReveal ?? 0 > 0,
    [availableItems?.itemsAvailable?.u1AiSearchReveal]
  );
  const isShortcutAvailable = useMemo(() => {
    return eligiblePlans.length > 0;
  }, [eligiblePlans.length]);

  const { data: profileBoostData } = useProfileBoostQuery();
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();

  const souldBeMaleAndMatchWithFemaleOnly =
    userDetails?.gender === 'Male' &&
    userDetails?.matchWithGenders?.includes('Female') &&
    userDetails?.matchWithGenders?.length === 1;

  // Collect all eligible widgets for rotation (OG Cycle - P0 to P8)
  const eligibleWidgets = useMemo(() => {
    const widgets: ProductNugdeProps[] = [];
    const swipeCount = MemeSwipeCountManager.swipeCount;

    // P0: Profile Nudge (Show until first profile rec comes)
    const showMatchWidget = !!widgetDetails?.widgetDetails?.showProgressBar;
    if (showMatchWidget) {
      widgets.push({
        type: 'FIRST_PROFILE_REC' as const,
        count: getFetchMatchPercent(
          swipeCount,
          matchEquationData?.equation ?? [10, 10]
        ),
        photoUrl:
          widgetDetails?.widgetDetails.progressBarState?.widgetUserPhotos?.[0],
        isStatic: true,
      });
    }

    // P1: Matchmaker
    if (captureAboutMe || captureIdealMatch) {
      widgets.push({
        type: 'MATCHMAKER' as const,
        descriptionOverride:
          anyAboutMeData || anyIdealMatchData
            ? 'Finish your chat with Riya to find your best match!'
            : 'Chat with Riya to find your best match instantly!',
      });
    }

    // P2: Poke
    const hasPokeContext =
      (u2PokesCount > 0 && firstSyPokeProfile) ||
      !!pokeProfile?.otherUserProfile;
    if (hasPokeContext) {
      widgets.push({
        type: 'POKE' as const,
        user2:
          u2PokesCount > 0
            ? firstSyPokeProfile?.otherUserProfile?.firstName
            : pokeProfile?.otherUserProfile?.firstName,
        photoUrl:
          u2PokesCount > 0
            ? firstSyPokeProfile?.otherUserProfile?.profilePhotoUrl
            : pokeProfile?.otherUserProfile?.userMedia?.[0]?.photoUrl,
        count: u2PokesCount,
        userGender: userDetails?.gender,
        targetGender:
          u2PokesCount > 0
            ? firstSyPokeProfile?.otherUserProfile?.gender
            : pokeProfile?.otherUserProfile?.gender,
      });
    }

    // P3: Personality (Regular Rotation within specific swipe range)
    const isPersonalityInRange = remainingSwipeCount <= 10;
    if (isPersonalityInRange && !isInsightRevealed) {
      widgets.push({
        type: 'INSIGHT' as const,
        count: remainingSwipeCount,
        isStatic: true,
      });
    }

    // P4: Shortcut
    if (
      isShortcutMinPostsInteracted &&
      isShortcutAvailable &&
      !isHaveShortcuts
    ) {
      widgets.push({
        type: 'SHORTCUT' as const,
      });
    }

    // P5: AI Search (PEOPLE_FINDER) - if not purchased
    if (!isHaveAiSearch) {
      widgets.push({
        type: 'PEOPLE_FINDER' as const,
        userGender: userDetails?.gender,
      });
    }

    // P6: Interest - If not filled
    const hasInterests =
      userDetails?.interests && userDetails.interests.length > 0;
    if (!hasInterests) {
      widgets.push({
        type: 'INTEREST' as const,
        userGender: userDetails?.gender,
      });
    }

    // P7: RB (Religious Beliefs) - If not filled
    const hasReligiousBelief = !!userDetails?.religiousBelief;
    if (!hasReligiousBelief) {
      widgets.push({
        type: 'RELIGIOUS_BELIEFS' as const,
        userGender: userDetails?.gender,
      });
    }

    // P8: Boost - Add if eligible
    if (!isProfileBoostActive && souldBeMaleAndMatchWithFemaleOnly) {
      widgets.push({ type: 'BOOST' as const });
    }

    return widgets;
  }, [
    userDetails?.gender,
    userDetails?.interests,
    userDetails?.religiousBelief,
    widgetDetails?.widgetDetails?.showProgressBar,
    widgetDetails?.widgetDetails.progressBarState?.widgetUserPhotos,
    u2PokesCount,
    pokeProfile?.otherUserProfile,
    remainingSwipeCount,
    isInsightRevealed,
    isShortcutAvailable,
    isHaveShortcuts,
    isHaveAiSearch,
    isProfileBoostActive,
    isShortcutMinPostsInteracted,
    souldBeMaleAndMatchWithFemaleOnly,
    matchEquationData?.equation,
    firstSyPokeProfile,
    captureAboutMe,
    captureIdealMatch,
    anyAboutMeData,
    anyIdealMatchData,
  ]);

  // Separate Undo from INSIGHT trigger to prevent unnecessary re-memoization on swipe
  const undoWidget = useMemo<ProductNugdeProps | null>(() => {
    if (undoProfile && !undoDismissed) {
      return {
        type: 'UNDO' as const,
        name: undoProfile.otherUserProfile?.firstName,
        photoUrl: undoProfile.otherUserProfile?.userMedia?.[0]?.photoUrl,
        onTimerExpire: handleUndoExpire,
        undoProgress,
      };
    }
    return null;
  }, [undoProfile, undoDismissed, handleUndoExpire, undoProgress]);

  const personalityTrigger = useMemo<ProductNugdeProps | null>(() => {
    const isWoman = userDetails?.gender === 'Female';
    const isOverwriteTrigger = isWoman
      ? remainingSwipeCount === 30
      : remainingSwipeCount === 50;

    if (isOverwriteTrigger && remainingSwipeCount > 0 && !isInsightRevealed) {
      return { type: 'INSIGHT' as const, count: remainingSwipeCount };
    }
    return null;
  }, [userDetails?.gender, remainingSwipeCount, isInsightRevealed]);

  // Check for interrupt widgets (Overwrite Logic - UNDO or FIRST INSIGHT)
  const interruptWidget = undoWidget || personalityTrigger;

  // Use the widget rotation hook
  const { currentWidget: rotatedWidget } = useWidgetRotation({
    eligibleWidgets,
    interruptWidget,
    userGender: userDetails?.gender,
  });

  // Display the active widget (P0 to P8 or Overwrite)
  const activeWidget = rotatedWidget;

  // if (hasBlockedMatchSuggestions) return null;
  if (!activeWidget) return null;

  return (
    <View>
      <AnimatedWidgetWrapper activeWidget={activeWidget} />
    </View>
  );
};

// Animated wrapper component to handle fade transitions
const AnimatedWidgetWrapper = memo(
  ({ activeWidget }: { activeWidget: ProductNugdeProps }) => {
    const isFocused = useIsFocused();
    const [displayWidget, setDisplayWidget] =
      useState<ProductNugdeProps>(activeWidget);
    const [previousWidget, setPreviousWidget] =
      useState<ProductNugdeProps | null>(null);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const isInitialMount = useRef(true);
    const firstWidgetType = useRef<string | null>(null);

    const displayOpacity = useSharedValue(1);
    const previousOpacity = useSharedValue(0);
    const displayTranslateX = useSharedValue(0);
    const previousTranslateX = useSharedValue(0);

    useEffect(() => {
      if (!isFocused) return;
      if (lastSessionId !== AnalyticsManager.sessionId) {
        sessionLoggedWidgetTypes.clear();
        lastSessionId = AnalyticsManager.sessionId;
      }
      const currentType = displayWidget.type;
      // Skip if already logged in this session
      if (sessionLoggedWidgetTypes.has(currentType)) return;

      const getWidgetEventName = (type: ProductNugdeProps['type']) => {
        switch (type) {
          case 'FIRST_PROFILE_REC':
            return 'First Profile Rec Widget Appeared';
          case 'INSIGHT':
            return 'Meme insight widget : Appeared';
          case 'INTEREST':
            return 'Interests Widget Appeared';
          case 'RELIGIOUS_BELIEFS':
            return 'Religious Beliefs Widget Appeared';
          case 'UNDO':
            return 'Undo Widget Appeared';
          case 'POKE':
            return 'Poke Widget Appeared';
          case 'PEOPLE_FINDER':
            return 'People Finder Widget Appeared';
          case 'SHORTCUT':
            return 'Shortcut Widget Appeared';
          case 'BOOST':
            return 'Boost Widget Appeared';
          default:
            return 'Widget Appeared';
        }
      };

      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeScreenWidget,
        eventName: getWidgetEventName(currentType),
        properties: {
          widget_type: currentType,
        },
      });
      console.log(`✅ Logged event for ${currentType} in current session.`);
      // Mark as logged in this session
      sessionLoggedWidgetTypes.add(currentType);
    }, [displayWidget.type, isFocused]);

    useEffect(() => {
      if (!isFocused) return;
      // On initial mount, just set the widget without animation
      if (isInitialMount.current) {
        setDisplayWidget(activeWidget);
        firstWidgetType.current = activeWidget.type;
        isInitialMount.current = false;
        return;
      }

      // Check if widget type changed
      if (displayWidget.type !== activeWidget.type) {
        // Check if this is a priority widget appearing (static or interrupt widgets)
        // These should appear immediately without animation to prevent flicker
        const isPriorityWidget =
          activeWidget.type === 'FIRST_PROFILE_REC' ||
          activeWidget.type === 'UNDO' ||
          activeWidget.isStatic;

        // If a priority widget appears and it wasn't the first widget we showed,
        // it means data loaded late - show it immediately without animation
        const isLateLoadingPriorityWidget =
          isPriorityWidget && firstWidgetType.current !== activeWidget.type;

        if (isLateLoadingPriorityWidget) {
          // Priority widgets that appear after initial load should replace immediately
          console.log(
            `🔄 Late-loading priority widget: ${activeWidget.type} replacing ${displayWidget.type}`
          );
          setDisplayWidget(activeWidget);
          setPreviousWidget(null);
          setIsTransitioning(false);
          return;
        }

        // Store current as previous
        setPreviousWidget(displayWidget);
        setIsTransitioning(true);

        // Use requestAnimationFrame to ensure previous widget is rendered first
        requestAnimationFrame(() => {
          // Setup positions for slide animation
          displayTranslateX.value = 400; // New widget starts from right
          previousTranslateX.value = 0; // Old widget at center
          displayOpacity.value = 0;
          previousOpacity.value = 1;

          // Update display widget after animation values are set
          setDisplayWidget(activeWidget);

          // Start animations immediately after state update
          requestAnimationFrame(() => {
            // Animate slide + fade
            displayTranslateX.value = withTiming(0, {
              duration: 300,
              easing: Easing.inOut(Easing.ease),
            });

            previousTranslateX.value = withTiming(-400, {
              duration: 300,
              easing: Easing.inOut(Easing.ease),
            });

            displayOpacity.value = withTiming(1, {
              duration: 300,
              easing: Easing.inOut(Easing.ease),
            });

            previousOpacity.value = withTiming(
              0,
              {
                duration: 300,
                easing: Easing.inOut(Easing.ease),
              },
              (finished) => {
                if (finished) {
                  runOnJS(setIsTransitioning)(false);
                  runOnJS(setPreviousWidget)(null);
                }
              }
            );
          });
        });
      } else {
        setDisplayWidget(activeWidget);
      }
    }, [
      activeWidget,
      displayWidget.type,
      displayOpacity,
      previousOpacity,
      displayTranslateX,
      previousTranslateX,
      displayWidget,
      isFocused,
    ]);

    const displayAnimatedStyle = useAnimatedStyle(() => {
      return {
        opacity: displayOpacity.value,
        transform: [{ translateX: displayTranslateX.value }],
      };
    });

    const previousAnimatedStyle = useAnimatedStyle(() => {
      return {
        opacity: previousOpacity.value,
        transform: [{ translateX: previousTranslateX.value }],
      };
    });

    return (
      <View style={{ overflow: 'hidden' }}>
        {isTransitioning && previousWidget ? (
          <>
            {/* Previous widget - base layer, fades out while sliding */}
            <Animated.View style={previousAnimatedStyle}>
              <ProductNugdeWidget
                key={`prev-${previousWidget.type}-${previousWidget.name || ''}`}
                {...previousWidget}
              />
            </Animated.View>

            {/* Display widget - overlay, fades in while sliding */}
            <Animated.View
              style={[
                { position: 'absolute', top: 0, left: 0, right: 0 },
                displayAnimatedStyle,
              ]}
            >
              <ProductNugdeWidget
                key={`curr-${displayWidget.type}-${displayWidget.name || ''}`}
                {...displayWidget}
              />
            </Animated.View>
          </>
        ) : (
          //no transition - just show display widget without animation
          <View>
            <ProductNugdeWidget
              key={`curr-${displayWidget.type}-${displayWidget.name || ''}`}
              {...displayWidget}
            />
          </View>
        )}
      </View>
    );
  }
);

const ProductNugdeWidget = memo(
  ({
    type,
    user2,
    name = '',
    photoUrl = '',
    count,
    descriptionOverride,
    onTimerExpire,
    userGender,
    targetGender,
    undoProgress: undoProgressProp,
  }: ProductNugdeProps) => {
    const isFocused = useIsFocused();
    const navigation = useNavigation<NavigationProp>();
    const localUndoProgress = useSharedValue(100);
    const undoProgress = undoProgressProp || localUndoProgress;
    const standardProgress = useMemo(() => {
      if (type === 'FIRST_PROFILE_REC') {
        return count ?? 0;
      }
      return 100 - (count ?? 0);
    }, [count, type]);

    const animatedProgressStyle = useAnimatedStyle(() => {
      return {
        width: `${Math.max(
          0,
          Math.min(100, undoProgress.value)
        )}%` as `${number}%`,
      };
    });

    const onTimerExpireRef = useRef(onTimerExpire);
    useEffect(() => {
      onTimerExpireRef.current = onTimerExpire;
    }, [onTimerExpire]);

    useEffect(() => {
      if (!isFocused) {
        cancelAnimation(undoProgress);
        return;
      }

      if (type === 'UNDO') {
        // Only start the animation if it's not already running or at initial state
        if (undoProgress.value === 100) {
          undoProgress.value = withTiming(
            0,
            {
              duration: UNDO_COUNTDOWN * 1000,
              easing: Easing.linear,
            },
            (finished) => {
              if (finished && onTimerExpireRef.current) {
                runOnJS(onTimerExpireRef.current)();
              }
            }
          );
        }
      } else {
        cancelAnimation(undoProgress);
        undoProgress.value = 100; // Reset for next time
      }
    }, [type, undoProgress, isFocused]);

    const title = useMemo(() => {
      switch (type) {
        case 'UNDO':
          return `💙 UNDO SNOOZE`;
        case 'SHORTCUT':
          return `⏩ SHORTCUT`;
        case 'POKE': {
          if (count && count > 0) {
            return `👉 RECEIVED POKE`;
          }
          const pronoun =
            targetGender === 'Male'
              ? 'HIM'
              : targetGender === 'Female'
              ? 'HER'
              : 'THEM';
          return `👉 POKE ${pronoun}`;
        }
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
        case 'FIRST_PROFILE_REC':
          return `🩵 SEE YOUR FIRST PROFILE`;
        case 'MATCHMAKER':
          return `💁🏻‍♀️ PERSONAL MATCHMAKER`;
        default:
          return ``;
      }
    }, [count, type, targetGender]);

    const description = useMemo(() => {
      if (descriptionOverride) return descriptionOverride;
      const isMale = userGender === 'Male';
      switch (type) {
        case 'UNDO':
          return `Snoozed by mistake? Undo the snooze and see ${name} again.`;
        case 'SHORTCUT':
          return `Skip memes. See profiles directly with shortcut`;
        case 'POKE': {
          if (count && count > 0) {
            return `Somebody poked you! Check it out.`;
          }
          const pronoun =
            targetGender === 'Male'
              ? 'his'
              : targetGender === 'Female'
              ? 'her'
              : 'their';
          return `${
            user2 ?? 'Someone'
          } viewed your profile but didn't react. Poke ${pronoun} profile!`;
        }
        case 'BOOST':
          return `Boost your profile to increase your chances of likes`;
        case 'PEOPLE_FINDER':
          return isMale
            ? `Stop swiping. Find your THE ONE in a single search`
            : `Find someone who meets every standard you set`;
        case 'INTEREST':
          return isMale
            ? `People discover profiles through interests. Add yours.`
            : `Add your interests to attract the right match`;
        case 'RELIGIOUS_BELIEFS':
          return isMale
            ? `Add your beliefs to get better-aligned matches`
            : `Sharing your beliefs helps you find someone compatible`;
        case 'INSIGHT':
          return count && count >= 9
            ? `Every swipe brings you closer to a unique insight`
            : `Just a few more memes to get your insight`;
        case 'FIRST_PROFILE_REC':
          return `Swipe right or left on memes to help us understand your vibe`;
        default:
          return '';
      }
    }, [
      type,
      descriptionOverride,
      name,
      user2,
      count,
      targetGender,
      userGender,
    ]);

    const lockedInsightsBottomSheetRef = useRef<BottomSheetRef>(null);
    const onPressInsightWidget = useCallback(() => {
      lockedInsightsBottomSheetRef.current?.present();
    }, []);

    const onPressMatchMakerWidget = useCallback(() => {
      navigation.navigate('Meet', { source: 'widget_card' });
    }, [navigation]);

    const onPressShortcutWidget = useCallback(() => {
      const variant = remoteConfig().getString('shortcut_widget_variant');
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Shortcut Widget Clicked',
        properties: {
          variant: variant === 'A' ? 'Shortcut Screen' : 'Pricing Screen',
        },
      });
      if (variant === 'A') {
        navigation.navigate('Home', {
          screen: 'Shortcut',
          params: {},
        });
      } else {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'SHORTCUT_PROFILE',
            isSwipeable: true,
            source: 'Feed Screen Widget',
          },
        });
      }
    }, [navigation]);

    const undoInfo = useUndoProfileQuery({});
    // const { data: availableItems } = useFetchAvailableItems();
    const undoProfile = undoInfo?.pendingMatch;
    // const undoVariant = undoInfo?.userVariant ?? 'A';
    // const totalUndosLeft = availableItems?.itemsAvailable.undoSnooze ?? 0;
    const onPressUndoWidget = useCallback(() => {
      if (undoProfile) {
        // if (undoVariant === 'B' && totalUndosLeft < 1) {
        //   navigation.navigate('Monetization', {
        //     screen: 'Pricing',
        //     params: {
        //       groupType: 'UNDO_SNOOZE',
        //       isSwipeable: false,
        //       source: 'Meme Card',
        //     },
        //   });
        //   return;
        // }
        onTimerExpire?.();
        setTimeout(() => {
          navigation.navigate('MatchSuggestion', {
            type: 'pending',
            parent: 'meme-swipe',
            undoFrom: 'meme-swipe',
            undoProfile: undoProfile,
          });
        }, 0);
      }
    }, [undoProfile, navigation, onTimerExpire]);

    // Get widget name for analytics
    const getWidgetEventName = useCallback(
      (eventAction: 'Appeared' | 'Clicked') => {
        switch (type) {
          case 'FIRST_PROFILE_REC':
            return `First Profile Rec Widget ${eventAction}`;
          case 'INSIGHT':
            return `Meme insight widget : ${eventAction}`;
          case 'INTEREST':
            return `Interests Widget ${eventAction}`;
          case 'RELIGIOUS_BELIEFS':
            return `Religious Beliefs Widget ${eventAction}`;
          case 'UNDO':
            return `Undo Widget ${eventAction}`;
          case 'POKE':
            return `Poke Widget ${eventAction}`;
          case 'PEOPLE_FINDER':
            return `People Finder Widget ${eventAction}`;
          case 'SHORTCUT':
            return `Shortcut Widget ${eventAction}`;
          case 'BOOST':
            return `Boost Widget ${eventAction}`;
          default:
            return `Widget ${eventAction}`;
        }
      },
      [type]
    );

    // Analytics logging is now handled at AnimatedWidgetWrapper level to prevent duplicates
    // This component no longer logs "Appeared" events directly

    const logClickEvent = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeScreenWidget,
        eventName: getWidgetEventName('Clicked'),
        properties: {
          widget_type: type,
        },
      });
    }, [type, getWidgetEventName]);

    const handlePress = () => {
      logClickEvent();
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
        case 'SHORTCUT':
          onPressShortcutWidget();
          break;
        case 'BOOST':
          navigation.navigate('UserProfile', {
            screen: 'UserProfileOverview',
            params: { openBoostProfile: true },
          });
          break;
        case 'INTEREST':
          navigation.navigate('UserProfile', {
            screen: 'UserProfileEdit',
            params: { openInterests: true, scrollToSection: 'interests' },
          });
          break;
        case 'RELIGIOUS_BELIEFS':
          navigation.navigate('UserProfile', {
            screen: 'UserProfileEdit',
            params: {
              openReligiousBeliefs: true,
              scrollToSection: 'religiousBeliefs',
            },
          });
          break;
        case 'UNDO':
          onPressUndoWidget();
          break;
        case 'INSIGHT':
          onPressInsightWidget();
          break;
        case 'MATCHMAKER':
          onPressMatchMakerWidget();
          break;
        default:
          break;
      }
    };

    const progressBarStyle = [
      styles.progressBarContainer,
      type === 'UNDO' ? styles.progressBarBottom : styles.progressBarTop,
    ];

    return (
      <>
        <Pressable style={styles.wrapper} onPress={handlePress}>
          {(type === 'INSIGHT' ||
            type === 'FIRST_PROFILE_REC' ||
            type === 'UNDO') && (
            <View style={progressBarStyle}>
              {type === 'UNDO' ? (
                <Animated.View
                  style={[styles.progressBar, animatedProgressStyle]}
                />
              ) : (
                <ProgressBar
                  backgroundColor={colors.divider.dividerWhiteDiv}
                  progress={standardProgress}
                  variant="xs"
                />
              )}
            </View>
          )}
          {type === 'FIRST_PROFILE_REC' || type === 'INSIGHT' ? (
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
                coloredWords={name ? [name, 'THE ONE'] : ['THE ONE']}
                normalColor={colors.typography.vampireBlack}
                style={styles.infoText}
                text={description}
                variant="b2-m"
              />
            </View>
          )}
          <WidgetIcon photoUrl={photoUrl} type={type} />
        </Pressable>
        <LockedInsightsBottomSheet ref={lockedInsightsBottomSheetRef} />
      </>
    );
  }
);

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
    case 'FIRST_PROFILE_REC':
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
    case 'MATCHMAKER':
      return (
        <View style={styles.imageWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.botRiya}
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
