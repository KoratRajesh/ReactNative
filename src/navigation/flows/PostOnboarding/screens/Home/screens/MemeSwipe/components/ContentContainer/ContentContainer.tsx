import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { BottomSheet, BottomSheetRef, Show } from '@components';
import type { InitData, MemeSwipeableItem, PromoSwipeableItem } from '@types';
import {
  InterventionQueryData,
  PendingMatchQueryData,
  useFetchInitData,
  useInitDataMutation,
  useInterventionDataQuery,
  useMatchEquationQuery,
  usePendingMatches,
  useScreenshotMemeMutation,
  useSendFacebookEventMutation,
  useSendSnapchatEventMutation,
  useShortcutTooltipNudge,
  useSwipeContentMutation,
  useSwipeableContent,
  useToPokeProfiles,
  useUserDetailsQuery,
} from '@hooks';
import { MemeSwipeAction, NavigationProp } from '../../types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, getCanFetchMoreMatches } from '@utils';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { AppState } from 'react-native';
import BoostProfileWidget from '../BoostProfileWidget';
import CardStack from '../CardStack';
import Constants from 'expo-constants';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import LockedInsightsBottomSheet from '../LockedInsightsBottomSheet';
import LockedInsightsWidget from '../LockedInsightsWidget';
import MatchWidget from '../MatchWidget';
import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MemeFailReloadCard from '../MemeFailReloadCard';
import MemeLoadingFallback from '../MemeLoadingFallback';
import { PokeHeader } from '../../../SchmoozedYouMatches/SchmoozedYouScreen';
import { Action, Props } from './types';
import ShortcutWidget from '../ShortcutWidget';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { addScreenshotListener } from 'react-native-detector';
import remoteConfig from '@react-native-firebase/remote-config';
import { useCalculateSyGrid } from '../../../SchmoozedYouMatches/hooks';
import { useMemeShareSheet } from '../../providers';
import { useQueryClient } from '@tanstack/react-query';
import Header from './Header';
import FirstProfileModal from './FirstProfileModal';
import { colors } from '@foundation';
import AiProductModal from './AiProductModal';
import FreeProductModal from './FreeProductModal';
import { EventRegister } from 'react-native-event-listeners';
const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const ContentContainer = ({
  onLongPress,
  onTapHandleName,
  residualTime,
  trackingTime,
  closeOptionsBottomSheet,
}: Props) => {
  const firstProfileBottomSheetRef = useRef<BottomSheetRef>(null);
  const aiProductModalRef = useRef<BottomSheetRef>(null);
  const freeProductModalRef = useRef<BottomSheetRef>(null);
  const { sections: syGrid } = useCalculateSyGrid();
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  const [hidePokeHeader, setHidePokeHeader] = useState(false);
  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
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
  const dataList = useMemo(() => {
    if (!data) return [];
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
          if (!oldData) return oldData;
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

  const backgroundTime = useRef(new Date());
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const checkAndNavigateToMatchRec = useCallback(() => {
    const pendingMatches = queryClient.getQueryData<PendingMatchQueryData>(
      QueryKeyGenerator.PendingMatches()
    );

    const parent = 'meme-swipe';
    if (pendingMatches && pendingMatches.pendingMatchList.length > 0) {
      if (!config?.matchFUEShown) {
        navigation.navigate('MatchFUE');
      } else {
        navigation.navigate('MatchSuggestion', { type: 'pending', parent });
      }
    } else if (pendingMatches && pendingMatches.schmoozedYouList.length > 0) {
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
      if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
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
      if (!data?.list || data.list.length == 0 || !isFocused) return;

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
      }
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
          if (!oldData) return oldData;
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
    [queryClient]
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
          args.data.bucket === 'poke_intro_card'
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

  const onPressInsightWidget = useCallback(() => {
    lockedInsightsBottomSheetRef.current?.present();
  }, []);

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
      });
    } else {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SHORTCUT_PROFILE',
          isSwipeable: true,
        },
      });
    }
  }, [navigation]);
  const onPokeHeaderPress = useCallback(() => {
    navigation.navigate('SchmoozedYou');
    setHidePokeHeader(true);
  }, [navigation]);
  const u2_pokes_count = useMemo(() => {
    return syGrid?.find((item) => item.title == 'Poked you')?.data?.length ?? 0;
  }, [syGrid]);
  const handleAction = useCallback((action: Action) => {
    if (!action || !action.type) {
      return;
    }
    if (action.type == 'deeplink') {
      EventRegister.emit('deeplink', { url: action.url, componentId: 'Home' });
    }
  }, []);
  return (
    <>
      <Header />
      {/* <PiHeaderView /> */}
      {!hidePokeHeader &&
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
        ))}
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
      <BottomSheet
        ref={freeProductModalRef}
        disableBottomPadding
        backgroundStyle={{ backgroundColor: colors.background.lightBlue }}
      >
        <FreeProductModal
          handleAction={handleAction}
          data={{
            genericHeaderImage: {
              url: 'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-female-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072858Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=df2323546665769c825b69ae451c158347c96e18bc3da3afeceb46fef63c7f0b',
            },
            title:
              'You have 1 FREE compliment. Guys respond better to compliments!',
            subtitle: '1 compliment left',
            info: {
              title: 'Compliments are 3x more likely to get a match!',
              icon: 'http://some url',
            },
            button: {
              title: 'Get Compliment',
              icon: 'http://some url',
              action: {
                type: 'deeplink',
                url: 'schmooze://pricing',
              },
            },
          }}
        />
      </BottomSheet>
      <BottomSheet ref={aiProductModalRef}>
        <AiProductModal
          data={{
            title:
              'Use “AI COMPLIMENT” for any profile recommendation who caught your eye 👀',
            media: {
              type: 'IMAGE',
              url: 'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-female-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072858Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=df2323546665769c825b69ae451c158347c96e18bc3da3afeceb46fef63c7f0b',
            },
          }}
        />
      </BottomSheet>
      <BottomSheet
        ref={firstProfileBottomSheetRef}
        disableBottomPadding
        backgroundStyle={{ backgroundColor: colors.background.lightBlue }}
      >
        <FirstProfileModal
          handleAction={handleAction}
          data={{
            cta: {
              text: 'know more',
            },
            title: 'First profile is a few swipes away',
            subtitle:
              'Every meme you swipe helps us find people who match your vibe. Keep swiping to see your first profile!',
            imageLeft:
              'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-female-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072858Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=df2323546665769c825b69ae451c158347c96e18bc3da3afeceb46fef63c7f0b',
            imageRight:
              'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-male-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072940Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=81b09de938f2d9cb09bbb5b1d0b14ae01c184860de465331d1010044fd975b0f',
          }}
        />
      </BottomSheet>
    </>
  );
};

export default memo(ContentContainer);
