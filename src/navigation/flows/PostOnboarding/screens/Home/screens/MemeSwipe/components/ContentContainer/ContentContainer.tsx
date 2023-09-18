import Constants from 'expo-constants';
import {
  useFetchInitData,
  useInitDataMutation,
  useMatchEquationQuery,
  useScreenshotMemeMutation,
  useSwipeContentMutation,
  useSwipeableContent,
  useUserDetailsQuery,
} from '@hooks';
import { InitData, MemeSwipeableItem, PromoSwipeableItem } from '@types';
import { useMemeShareSheet } from '../../providers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator, getCanFetchMoreMatches } from '@utils';
import { AnalyticsManager, MemeSwipeCountManager } from '@managers';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import { addScreenshotListener } from 'react-native-detector';
import { primitiveStorage } from '@storage';
import { AppState } from 'react-native';
import { MemeSwipeAction } from '../../types';
import MatchWidgetVisibilityDetector from '../MatchWidgetVisibilityDetector';
import MatchWidget from '../MatchWidget';
import { Show } from '@components';
import MemeLoadingFallback from '../MemeLoadingFallback';
import CardStack from '../CardStack';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const ContentContainer = ({
  onLongPress,
  onPress,
  residualTime,
  trackingTime,
  setComingSoonModalVisible,
}: {
  onLongPress: (item: MemeSwipeableItem) => void;
  onPress: (item: MemeSwipeableItem) => void;
  residualTime: React.MutableRefObject<number>;
  trackingTime: React.MutableRefObject<Date>;
  setComingSoonModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];
  const queryClient = useQueryClient();
  let backgroundTime = new Date();

  const {
    data: matchEquationData,

    isFetching: matchEquationFetching,
  } = useMatchEquationQuery();
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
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
      });
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [data, screenshotMutate, isFocused, showMemeShareSheet]);

  const registerAdEventForMemeSwipe = () => {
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
      if (swipeCount >= 10) {
        AnalyticsManager.registerAppsflyerEventForAttribution('10 Meme Swipes');
        AnalyticsManager.registerAdsEvent('10_meme_swipes');
        mutateAsync({
          adEvents: {
            ...config.adEvents,
            '10 Meme Swipes': true,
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

  AppState.addEventListener('change', (status) => {
    if (appState.current.match(/inactive|background/) && status === 'active') {
      appState.current = status;

      if (new Date().getTime() - backgroundTime.getTime() > 1000 * 60 * 2) {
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
  }) => {
    registerAdEventForMemeSwipe();

    const time =
      residualTime.current +
      (new Date().getTime() - trackingTime.current.getTime());
    const timeInSec = time / 1000;
    residualTime.current = 0;
    trackingTime.current = new Date();

    switch (args.action) {
      // TODO: Handle bookmark case.
      case 'SCHMOOZE':
      case 'SNOOZE':
      case 'RELATE':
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
          screenTime: timeInSec,
          tags: args.data.tags,
        });
        break;

      case 'SHARE':
        if (!args.data.isPromo) {
          showMemeShareSheet({
            id: args.data.id,
            shareUrl: args.data.shareUrl,
            type: args.data.type,
            screen: 'Feed Screen',
          });
        }
        break;
    }
  };

  return (
    <>
      <MatchWidgetVisibilityDetector>
        <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
      </MatchWidgetVisibilityDetector>
      <Show when={!isError}>
        <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
          <CardStack
            list={dataList}
            setComingSoonModalVisible={setComingSoonModalVisible}
            onLongPress={onLongPress}
            onPress={onPress}
            onSharePress={showMemeShareSheet}
            onSwipe={swipeHandler}
          />
        </Show>
      </Show>
    </>
  );
};

export default ContentContainer;
