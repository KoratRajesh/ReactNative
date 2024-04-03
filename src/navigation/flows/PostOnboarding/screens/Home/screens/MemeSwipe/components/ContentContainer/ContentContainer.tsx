import { BottomSheetRef, Show } from '@components';
import {
  useScreenshotMemeMutation,
  useSendSnapchatEventMutation,
  useSendFacebookEventMutation,
  useSwipeableContent,
  useMatchEquationQuery,
  useFetchInitData,
  useSwipeContentMutation,
  useUserDetailsQuery,
  useInitDataMutation,
  PendingMatchQueryData,
} from '@hooks';
import { MemeSwipeCountManager, AnalyticsManager } from '@managers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { primitiveStorage } from '@storage';
import { useQueryClient } from '@tanstack/react-query';
import type { InitData, MemeSwipeableItem, PromoSwipeableItem } from '@types';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
import { addScreenshotListener } from 'react-native-detector';
import { useMemeShareSheet } from '../../providers';
import { MemeSwipeAction } from '../../types';
import CardStack from '../CardStack';
import MatchWidget from '../MatchWidget';
import { NavigationProp } from '../../types';
import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MemeLoadingFallback from '../MemeLoadingFallback';
import Constants from 'expo-constants';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { Props } from './types';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const ContentContainer = ({
  onLongPress,
  residualTime,
  trackingTime,
  closeOptionsBottomSheet,
}: Props) => {
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  const { mutateAsync: snapchatMutate } = useSendSnapchatEventMutation({});
  const { mutateAsync: facebookMutate } = useSendFacebookEventMutation({});
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const navigation = useNavigation<NavigationProp>();
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = useMemo(() => {
    if (!data) return [];
    return data.list;
  }, [data]);
  const queryClient = useQueryClient();
  let backgroundTime = new Date();
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const checkAndNavigateToMatchRec = useCallback(() => {
    const pendingMatches = queryClient.getQueryData<PendingMatchQueryData>(
      QueryKeyGenerator.PendingMatches()
    );
    if (pendingMatches && pendingMatches.pendingMatchList.length > 0) {
      if (config?.matchFUEShown) {
        navigation.navigate('MatchSuggestion');
      } else {
        navigation.navigate('MatchFUE');
      }
    }
  }, [config?.matchFUEShown, navigation, queryClient]);

  const { data: matchEquationData, isFetching: matchEquationFetching } =
    useMatchEquationQuery();

  const { data: isRelateAnimationEnabled } = useFetchInitData({
    select: (data) => data.isRelateAnimationEnabled,
  });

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
        memeId: data?.list[0].id,
        viewType: 'feed',
      });
      const meme = data.list[0];
      showMemeShareSheet({
        id: meme.id,
        shareUrl: meme.shareUrl,
        type: meme.type,
        screen: 'Feed Screen',
        flow: 'post',
        shareThumbnailUrl: meme.shareThumbnailUrl,
      });
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [data, screenshotMutate, isFocused, showMemeShareSheet]);

  const registerAdEventForMemeSwipe = async () => {
    if (config && !config.adEvents['First Meme Swipe']) {
      AnalyticsManager.registerAppsflyerEventForAttribution('First Meme Swipe');
      AnalyticsManager.registerAdsEvent('first_meme_swipe');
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
        mutateAsync({
          adEvents: {
            ...config.adEvents,
            'Female First Meme Swipe': true,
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
                  'Female First Meme Swipe': true,
                },
              },
            };
          }
        );
      }
    }

    if (config && !config.adEvents['10 Meme Swipes']) {
      const swipeCount = primitiveStorage.getNumber('swipeCount') ?? 0;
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
          mutateAsync({
            adEvents: {
              ...config.adEvents,
              'Female 10 Meme Swipes': true,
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
                    'Female 10 Meme Swipes': true,
                  },
                },
              };
            }
          );
        }
      } else {
        primitiveStorage.set('swipeCount', swipeCount + 1);
      }
    }
  };

  const appState = useRef(AppState.currentState);
  const referralBottomSheetRef = useRef<BottomSheetRef>(null);

  const openReferralSheet = () => {
    referralBottomSheetRef.current?.present();
  };

  AppState.addEventListener('change', (status) => {
    if (appState.current.match(/inactive|background/) && status === 'active') {
      appState.current = status;

      if (new Date().getTime() - backgroundTime.getTime() > 1000 * 60 * 20) {
        queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
        queryClient.invalidateQueries({
          queryKey: QueryKeyGenerator.SwipeableMemes(),
        });
      }
    } else if (appState.current.match(/active/) && status === 'background') {
      backgroundTime = new Date();
      appState.current = status;
    }
  });

  const isEmptyAndLoading =
    ((dataList?.length ?? 0) === 0 && isFetching) || matchEquationFetching;

  const { data: user } = useUserDetailsQuery();

  const { mutateAsync } = useInitDataMutation();

  const swipeHandler = async (args: {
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
        if (isRelateAnimationEnabled) {
          setTimeout(() => {
            navigation.navigate('RelateMeme', {
              memeInfo: {
                id: args.data.id,
                uri: args.data.contentUrl,
                contentType: args.data.type,
                bookmarkId: args.data.bookmarkId ?? -1,
                blurhash: args.data.blurhash,
                shareUrl: args.data.shareUrl,
                shareThumbnailUrl: args.data.shareThumbnailUrl,
              },
              callbackFn: checkAndNavigateToMatchRec,
            });
          }, 0);
          fireCommonMutation();
        } else {
          fireCommonMutation();
        }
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
    if (args.action === 'SNOOZE' || args.action === 'SCHMOOZE') {
      checkAndNavigateToMatchRec();
    }
  };

  // TODO: Add error fallback
  return (
    <>
      <MatchWidgetVisibilityDetector>
        <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
      </MatchWidgetVisibilityDetector>
      <Show when={!isError}>
        <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
          <CardStack
            list={dataList}
            openReferralSheet={openReferralSheet}
            onLongPress={onLongPress}
            onSharePress={showMemeShareSheet}
            onSwipe={swipeHandler}
          />
        </Show>
      </Show>
      <InviteConnectionsBottomSheet
        ref={referralBottomSheetRef}
        showRewardCard
        onDismiss={() => {
          console.log('');
        }}
      />
    </>
  );
};

export default ContentContainer;
