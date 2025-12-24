import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { BottomSheetRef, Show } from '@components';
import type { InitData, MemeSwipeableItem, PromoSwipeableItem } from '@types';
import {
  InterventionQueryData,
  PendingMatchQueryData,
  useFetchInitData,
  useInitDataMutation,
  useInterventionDataQuery,
  useInterventionQueue,
  useMatchEquationQuery,
  usePendingMatches,
  useScreenshotMemeMutation,
  useSendFacebookEventMutation,
  useSendSnapchatEventMutation,
  useShortcutTooltipNudge,
  useSwipeContentMutation,
  useSwipeableContent,
  useUndoProfileQuery,
  // useToPokeProfiles,
  useUserDetailsQuery,
} from '@hooks';
import { MemeSwipeAction, NavigationProp } from '../../types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, getCanFetchMoreMatches } from '@utils';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
// import BoostProfileWidget from '../BoostProfileWidget';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import Constants from 'expo-constants';
import {
  Animated,
  AppState,
  Dimensions,
  PanResponder,
  View,
} from 'react-native';
import CardStack from '../CardStack';
import LockedInsightsBottomSheet from '../LockedInsightsBottomSheet';
// import LockedInsightsWidget from '../LockedInsightsWidget';
// import MatchWidget from '../MatchWidget';
// import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MemeFailReloadCard from '../MemeFailReloadCard';
import MemeLoadingFallback from '../MemeLoadingFallback';
// import { PokeHeader } from '../../../SchmoozedYouMatches/SchmoozedYouScreen';
// import Header from './Header';
import { Props } from './types';
// import ShortcutWidget from '../ShortcutWidget';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { addScreenshotListener } from 'react-native-detector';
import remoteConfig from '@react-native-firebase/remote-config';
import { useCalculateSyGrid } from '../../../SchmoozedYouMatches/hooks';
import { useMemeShareSheet } from '../../providers';
import { useQueryClient } from '@tanstack/react-query';
import UndoSnoozeWidget from '../UndoSnoozeWidget';
import FeedHeaderWidget from '../FeedHeaderWidget';
import { colors } from '@foundation';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const ContentContainer = ({
  onLongPress,
  onTapHandleName,
  residualTime,
  trackingTime,
  closeOptionsBottomSheet,
}: Props) => {
  const headerRef = useRef<{ handleMemeSwipe: () => void }>(null);
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  const { mutateAsync: snapchatMutate } = useSendSnapchatEventMutation({});
  const { mutateAsync: facebookMutate } = useSendFacebookEventMutation({});
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const navigation = useNavigation<NavigationProp>();
  const lockedInsightsBottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: user } = useUserDetailsQuery();
  const checkedForStoragePendingMatch = useRef(false);
  const { mutateAsync } = useInitDataMutation();
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const { data: pendingMatchData } = usePendingMatches({
    select: (data) => data.pendingMatchList,
  });
  const { processNextIntervention } = useInterventionQueue();
  const dataList = useMemo(() => {
    if (!data || !data.list) return [];
    return data.list;
  }, [data]);

  const queryClient = useQueryClient();

  const { updateMemeSwipeShortcutCount, memeSwipeCountAfterShortcut } =
    useShortcutTooltipNudge();
  //Free compliment logic start
  const todayDateString = new Date().toISOString().split('T')[0];
  const { data: configData } = useFetchInitData({});
  const { mutate: initData } = useInitDataMutation();
  const { data: interventionData } = useInterventionDataQuery();
  const handleFreeComplimentNotifTap = useCallback(() => {
    const shownDate =
      configData?.userAppConfig?.freeComplimentCardShownDate ?? '';
    const shownCount =
      configData?.userAppConfig?.freeComplimentCardShownCount ?? 0;
    const maxCount = configData?.freeComplimentScreenMaxView ?? 0;
    if (shownDate !== todayDateString && maxCount > shownCount) {
      const freeCompCard: MemeSwipeableItem = {
        id: -16,
        hasAudio: false,
        meta: '',
        score: 0,
        type: 'image',
        tags: [],
        bucket: 'free_compliment_card',
        thumbnailUrl: '',
        blurhash: '',
        contentUrl: '',
        isLastItem: false,
        shareThumbnailUrl: '',
        shareUrl: '',
        isPromo: false,
      };
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData || !oldData.list) return oldData;
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== 'free_compliment_card'
          );
          return {
            ...oldData,
            list: [freeCompCard, ...updatedList],
          };
        }
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.freeComplimentCard,
        eventName: 'Appeared',
      });
      processNextIntervention();
      initData({
        freeComplimentCardShownCount: shownCount + 1,
        freeComplimentCardShownDate: todayDateString,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, initData]);

  useEffect(() => {
    if (interventionData?.showFreeComplimentCard && configData && data) {
      handleFreeComplimentNotifTap();
      queryClient.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showFreeComplimentCard: false,
          };
        }
      );
    }
  }, [
    configData,
    data,
    handleFreeComplimentNotifTap,
    interventionData?.showFreeComplimentCard,
    queryClient,
  ]);
  //Finish free compliment card logic

  //AI Companion Intro Card card logic
  const isCreatedAfterNov18 = (profileCreatedAt: string): boolean => {
    const createdTimestamp = Date.parse(profileCreatedAt);
    if (isNaN(createdTimestamp)) return false;
    const NOV_18_2025_UTC = Date.UTC(2025, 10, 18);
    return createdTimestamp > NOV_18_2025_UTC;
  };

  const { mutate: initMutation } = useInitDataMutation();
  const addAICompanionIntroCard = useCallback(() => {
    const isAfter18th = isCreatedAfterNov18(user?.profileCreatedAt ?? '');
    const daysMoreThanTwo =
      (configData?.userAppConfig?.activityDateSet?.length ?? 0) > 2;
    const activityDaysCondition = !isAfter18th || daysMoreThanTwo;
    if (
      user &&
      dataList?.length > 0 &&
      configData &&
      !configData.userAppConfig.aiCompanionIntroCardShown &&
      activityDaysCondition
    ) {
      const aiCompanionIntroCard: MemeSwipeableItem = {
        id: -16,
        hasAudio: false,
        meta: '',
        score: 0,
        type: 'image',
        tags: [],
        bucket: 'ai_companion_intro_card',
        thumbnailUrl: '',
        blurhash: '',
        contentUrl: '',
        isLastItem: false,
        shareThumbnailUrl: '',
        shareUrl: '',
        isPromo: false,
      };
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData || !oldData.list) return oldData;
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== 'ai_companion_intro_card'
          );
          const insertAt = 4;
          const safeIndex = Math.min(insertAt, updatedList?.length ?? 0);
          return {
            ...oldData,
            list: [
              ...updatedList.slice(0, safeIndex),
              aiCompanionIntroCard,
              ...updatedList.slice(safeIndex),
            ],
          };
        }
      );
      setTimeout(() => {
        initMutation({ aiCompanionIntroCardShown: true });
      }, 1000);
    }
  }, [configData, dataList?.length, initMutation, queryClient, user]);

  useEffect(() => {
    addAICompanionIntroCard();
  }, [addAICompanionIntroCard]);

  const backgroundTime = useRef(new Date());
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const checkAndNavigateToMatchRec = useCallback(() => {
    const pendingMatches = queryClient.getQueryData<PendingMatchQueryData>(
      QueryKeyGenerator.PendingMatches()
    );

    const parent = 'meme-swipe';
    if (pendingMatches && (pendingMatches.pendingMatchList?.length ?? 0) > 0) {
      if (!config?.matchFUEShown) {
        navigation.navigate('MatchFUE');
      } else {
        navigation.navigate('MatchSuggestion', { type: 'pending', parent });
      }
    } else if (
      pendingMatches &&
      (pendingMatches.schmoozedYouList?.length ?? 0) > 0
    ) {
      if (!config?.matchFUEShown) {
        navigation.navigate('MatchFUE');
      } else {
        navigation.navigate('MatchSuggestion', { type: 'schmooze', parent });
      }
    }
  }, [config?.matchFUEShown, navigation, queryClient]);

  const { data: matchEquationData, isFetching: matchEquationFetching } =
    useMatchEquationQuery();

  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if (dataList?.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }

      if (
        getCanFetchMoreMatches(
          MemeSwipeCountManager.swipeCount + 1,
          matchEquationData?.equation ?? [10, 10]
        )
      ) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemeFeed,
          eventName: 'Match Condition Hit',
        });
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.PendingMatches(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });
  const isFocused = useIsFocused();
  useEffect(() => {
    const userDidScreenshot = () => {
      if (!data?.list || data.list?.length == 0 || !isFocused) return;

      screenshotMutate({
        memeId: data?.list[0]?.id,
        viewType: 'feed',
      });
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [data, screenshotMutate, isFocused]);

  const registerAdEventForMemeSwipe = useCallback(async () => {
    const swipeCount = primitiveStorage.getNumber('swipeCount') ?? 0;

    if (config && !config.adEvents['First Meme Swipe']) {
      AnalyticsManager.registerAppsflyerEventForAttribution('First Meme Swipe');
      AnalyticsManager.registerAdsEvent(
        `first_meme_swipe_${user?.gender?.toLowerCase()}`
      );
      AnalyticsManager.sendAppEventToAdjust(
        user?.gender === 'Female'
          ? AdjustEventTokenEnum.FirstMemeSwipeFemale
          : AdjustEventTokenEnum.FirstMemeSwipeMale
      );
      mutateAsync({
        adEvents: {
          ...config.adEvents,
          'First Meme Swipe': true,
        },
      });
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (prev: InitData) => {
          return {
            ...prev,
            userAppConfig: {
              ...prev.userAppConfig,
              adEvents: {
                ...prev.userAppConfig.adEvents,
                'First Meme Swipe': true,
              },
            },
          };
        }
      );
      if (user?.gender === 'Female') {
        AnalyticsManager.registerAppsflyerEventForAttribution(
          'Female First Meme Swipe'
        );
        AnalyticsManager.registerAdsEvent('female_first_meme_swipe');
      }
    }

    if (config && !config.adEvents['10 Meme Swipes']) {
      if (swipeCount == 10) {
        AnalyticsManager.registerAppsflyerEventForAttribution('10 Meme Swipes');
        AnalyticsManager.registerAdsEvent('10_meme_swipes');
        mutateAsync({
          adEvents: {
            ...config.adEvents,
            '10 Meme Swipes': true,
          },
        });
        snapchatMutate({
          eventName: 'ADD_CART',
        });
        facebookMutate({
          eventName: 'ten_meme_swipes',
        });
        AnalyticsManager.sendAppEventToAdjust(
          AdjustEventTokenEnum.TenMemeSwipes
        );
        queryClient.setQueryData(
          QueryKeyGenerator.InitData(),
          (prev: InitData) => {
            return {
              ...prev,
              userAppConfig: {
                ...prev.userAppConfig,
                adEvents: {
                  ...prev.userAppConfig.adEvents,
                  '10 Meme Swipes': true,
                },
              },
            };
          }
        );
        if (user?.gender === 'Female') {
          AnalyticsManager.registerAppsflyerEventForAttribution(
            'Female 10 Meme Swipes'
          );
          AnalyticsManager.registerAdsEvent('female_10_meme_swipes');
          snapchatMutate({
            eventName: 'SIGN_UP',
          });
          facebookMutate({
            eventName: 'female_ten_meme_swipes',
          });
        }
      }
    }
    primitiveStorage.set('swipeCount', swipeCount + 1);
  }, [
    config,
    facebookMutate,
    mutateAsync,
    queryClient,
    snapchatMutate,
    user?.gender,
  ]);

  const appState = useRef(AppState.currentState);
  const referralBottomSheetRef = useRef<BottomSheetRef>(null);

  const openReferralSheet = () => {
    referralBottomSheetRef.current?.present();
  };

  const onPressMemeOfficerCard = (item: MemeSwipeableItem) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeOfficerDiscoveryCard,
      eventName: 'Click through',
    });
    navigation.navigate('ChatMessages', {
      screen: 'CsAdminMessages',
      params: {
        messageList: item.actionMeta?.csMessages ?? [],
      },
    });
  };

  useEffect(() => {
    const listener = AppState.addEventListener('change', (status) => {
      if (
        appState.current.match(/inactive|background/) &&
        status === 'active'
      ) {
        appState.current = status;

        if (
          new Date().getTime() - backgroundTime.current.getTime() >
          1000 * 60 * 20
        ) {
          queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
          queryClient.invalidateQueries({
            queryKey: QueryKeyGenerator.SwipeableMemes(),
          });
        }
      } else if (appState.current.match(/active/) && status === 'background') {
        backgroundTime.current = new Date();
        appState.current = status;
      }
    });
    return () => {
      listener.remove();
    };
  }, [queryClient]);

  const isEmptyAndLoading =
    ((dataList?.length ?? 0) === 0 && isFetching) || matchEquationFetching;

  const handleLocalMemeCard = useCallback(
    (action: MemeSwipeAction, bucket: string) => {
      if (bucket === 'free_compliment_card') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.freeComplimentCard,
          eventName: 'reacted',
          properties: {
            action: action,
          },
        });
      } else if (bucket === 'profile_rating_intro_card') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.IntroProfileRating,
          eventName: 'reacted',
          properties: {
            action: action,
          },
        });
      } else if (bucket === 'shortcut_intro_card') {
        //
      } else if (bucket === 'expand_match_filter_card') {
        //
      } else if (bucket === 'poke_intro_card') {
        //
      } else if (bucket === 'boost_intro_card') {
        //
      } else if (bucket === 'ai_for_profile_card') {
        initData({
          aiForProfileIntroCardShown: true,
        });
      } else if (bucket === 'ai_companion_intro_card') {
        //
      }
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData || !oldData.list) return oldData;
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== bucket
          );
          return {
            ...oldData,
            list: updatedList,
          };
        }
      );
    },
    [initData, queryClient]
  );

  const swipeHandler = useCallback(
    async (args: {
      action: MemeSwipeAction;
      data: MemeSwipeableItem | PromoSwipeableItem;
      shownAt: Date;
      videoPlaybackTime?: number;
    }) => {
      registerAdEventForMemeSwipe();
      closeOptionsBottomSheet();
      headerRef.current?.handleMemeSwipe();
      const time =
        residualTime.current +
        (new Date().getTime() - trackingTime.current.getTime());
      const timeInSec = time / 1000;
      residualTime.current = 0;
      trackingTime.current = new Date();

      const fireCommonMutation = () => {
        if (
          args.data.bucket === 'free_compliment_card' ||
          args.data.bucket === 'profile_rating_intro_card' ||
          args.data.bucket === 'shortcut_intro_card' ||
          args.data.bucket === 'expand_match_filter_card' ||
          args.data.bucket === 'poke_intro_card' ||
          args.data.bucket === 'boost_intro_card' ||
          args.data.bucket === 'ai_for_profile_card' ||
          args.data.bucket === 'ai_companion_intro_card'
        ) {
          handleLocalMemeCard(args.action, args.data.bucket);
        } else {
          mutate({
            action:
              args.action === 'SCHMOOZE'
                ? 'right'
                : args.action === 'RELATE'
                ? 'relate'
                : 'left',
            bucket: args.data.bucket,
            isPromoItem: args.data.isPromo,
            memeId: args.data.id,
            meta: args.data.meta,
            screenTime: args.videoPlaybackTime ?? timeInSec,
            tags: args.data.tags,
            playbackDuration: args.data.playbackDuration,
          });
        }
        //Logic for shortcut feature tooltip
        if (memeSwipeCountAfterShortcut < 3) {
          updateMemeSwipeShortcutCount(memeSwipeCountAfterShortcut + 1);
        }

        if (args.data.bucket === 'two_x_memes_activated') {
          queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
          queryClient.invalidateQueries({
            queryKey: QueryKeyGenerator.SwipeableMemes(),
          });
        }
        queryClient.setQueryData(
          QueryKeyGenerator.MemeVideoPlay(),
          (oldData: VideoPlayQueryData) => {
            return {
              ...oldData,
              playVideo: true,
            };
          }
        );
      };

      switch (args.action) {
        // TODO: Handle bookmark case.
        case 'SCHMOOZE':
          fireCommonMutation();
          break;
        case 'SNOOZE':
          fireCommonMutation();
          break;
        case 'RELATE':
          fireCommonMutation();
          break;

        case 'SHARE':
          if (!args.data.isPromo) {
            showMemeShareSheet({
              id: args.data.id,
              shareUrl: args.data.shareUrl,
              type: args.data.type,
              screen: 'Feed Screen',
              flow: 'post',
              shareThumbnailUrl: args.data.shareThumbnailUrl,
            });
          }
          break;
      }
      if (
        (args.action === 'SNOOZE' ||
          args.action === 'SCHMOOZE' ||
          args.action === 'RELATE') &&
        MemeSwipeCountManager.swipeCount >= 10
      ) {
        setTimeout(() => {
          checkAndNavigateToMatchRec();
        }, 50);
      }
    },
    [
      registerAdEventForMemeSwipe,
      closeOptionsBottomSheet,
      residualTime,
      trackingTime,
      memeSwipeCountAfterShortcut,
      queryClient,
      handleLocalMemeCard,
      mutate,
      updateMemeSwipeShortcutCount,
      showMemeShareSheet,
      checkAndNavigateToMatchRec,
    ]
  );

  useEffect(() => {
    if (checkedForStoragePendingMatch.current && !pendingMatchData) return;
    checkedForStoragePendingMatch.current = true;
    const pendingMatchList = primitiveStorage.getString(
      MetaInfoStorageKeys.MatchRecData
    );

    if (pendingMatchList) {
      checkAndNavigateToMatchRec();
    }
  }, [checkAndNavigateToMatchRec, pendingMatchData]);

  const onPressRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  // const [hidePokeHeader, setHidePokeHeader] = useState(false);
  // const { data: pokeProfilesData } = useToPokeProfiles();
  // const pokeProfiles = useMemo(
  //   () => pokeProfilesData?.suggestions,
  //   [pokeProfilesData]
  // );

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

  const onPressInsightWidget = useCallback(() => {
    lockedInsightsBottomSheetRef.current?.present();
  }, []);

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

  const { sections: syGrid } = useCalculateSyGrid();

  const u2_pokes_count = useMemo(() => {
    return syGrid?.find((item) => item.title == 'Poked you')?.data?.length ?? 0;
  }, [syGrid]);

  const onPokeHeaderPress = useCallback(() => {
    navigation.navigate('SchmoozedYou');
    // setHidePokeHeader(true);
  }, [navigation]);

  const [isHeaderVisible, setIsHeaderVisible] = useState(false);
  const [showUndo, setShowUndo] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const undoSlideAnim = useRef(new Animated.Value(screenWidth)).current;
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { data: undoProfile } = useUndoProfileQuery({ flow: 'PENDING_MATCH' });

  const onHeaderVisible = useCallback((visible: boolean) => {
    setIsHeaderVisible(visible);
  }, []);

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
    if (!isHeaderVisible) return;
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
  }, [isHeaderVisible, screenWidth, undoSlideAnim, hideUndoWidget]);

  useEffect(() => {
    if (undoProfile) {
      triggerUndoAnimation();
    }
  }, [triggerUndoAnimation, undoProfile]);

  return (
    <>
      {/* <Header ref={headerRef} /> */}
      {/* <PiHeaderView /> */}
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
          paddingHorizontal: 8,
          backgroundColor: colors.red,
        }}
      >
        <FeedHeaderWidget
          memeSwipeCount={MemeSwipeCountManager.swipeCount}
          u2PokesCount={u2_pokes_count}
          onPokeHeaderPress={onPokeHeaderPress}
          onPressBoostProfileWidget={onPressBoostProfileWidget}
          onPressInsightWidget={onPressInsightWidget}
          onPressShortcutWidget={onPressShortcutWidget}
          onWidgetVisible={onHeaderVisible}
        />
        {showUndo ? (
          <Animated.View
            {...panResponder.panHandlers}
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              left: 20,
              minHeight: 50,
              justifyContent: 'center',
              transform: [{ translateX: undoSlideAnim }],
            }}
          >
            <UndoSnoozeWidget
              isHeaderVisible={!isHeaderVisible}
              showUndoWidget={false}
              style={{
                borderTopRightRadius: 0,
                borderBottomRightRadius: 0,
                borderRightWidth: 0,
                flex: 1,
              }}
            />
          </Animated.View>
        ) : null}
        {!showUndo && (
          <UndoSnoozeWidget showUndoWidget isHeaderVisible={!isHeaderVisible} />
        )}
      </View>
      {/* <UndoSnoozeWidget showUndoWidget={false} /> */}
      {/* {!hidePokeHeader &&
        (pokeProfiles?.length ? (
          <PokeHeader
            source="meme-swipe"
            u2_pokes_count={u2_pokes_count}
            onPress={onPokeHeaderPress}
          />
        ) : (
          <>
            <MatchWidgetVisibilityDetector>
              <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
            </MatchWidgetVisibilityDetector>
            <LockedInsightsWidget onPress={onPressInsightWidget} />
            <BoostProfileWidget
              onPressBoostProfileWidget={onPressBoostProfileWidget}
            />
            <ShortcutWidget onPressShortcutWidget={onPressShortcutWidget} />
          </>
        ))} */}
      <Show
        fallback={<MemeFailReloadCard onPressRetry={onPressRetry} />}
        when={!isError}
      >
        <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
          <CardStack
            hideButtons={false}
            list={dataList}
            openReferralSheet={openReferralSheet}
            onLongPress={onLongPress}
            onPressMemeOfficerCard={onPressMemeOfficerCard}
            onSharePress={showMemeShareSheet}
            onSwipe={swipeHandler}
            onTapHandleName={onTapHandleName}
          />
        </Show>
      </Show>
      <InviteConnectionsBottomSheet
        ref={referralBottomSheetRef}
        showRewardCard
      />
      <LockedInsightsBottomSheet ref={lockedInsightsBottomSheetRef} />
    </>
  );
};

export default memo(ContentContainer);
