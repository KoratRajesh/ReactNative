import { useRef } from 'react';
import { AppState, Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import {
  Show,
  OutlinedText,
  TopNavIconButton,
  BottomSheetRef,
  BottomSheet,
  PlusIcon,
} from '@components';
import {
  CardStack,
  InviteCard,
  MatchWidget,
  MatchWidgetVisibilityDetector,
  MemeLoadingFallback,
  MemeShareSheet,
} from './components';
import { HeaderProfileButton } from '../../components';

import { MemeShareSheetProvider, useMemeShareSheet } from './providers';
import { useQueryClient } from '@providers';

import {
  useAppAvailabilityStatusQuery,
  useFetchInitData,
  useFetchMemeOfficerData,
  useMatchEquationQuery,
  useSwipeableContent,
  useSwipeContentMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { MemeSwipeAction, Props } from './types';
import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { CreateHandleBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const ugcSheetRef = useRef<BottomSheetRef>(null);
  const createHandleRef = useRef<BottomSheetRef>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[8]) };
  const {
    data: appAvailabilityStatus,
    isLoading: isAppAvailabilityStatusLoading,
  } = useAppAvailabilityStatusQuery({});
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const navigateToProfileScreen = () =>
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  const navigateToMemePreferencesScreen = () =>
    navigation.navigate('MemePreferences');
  const navigateToMemeProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Upload A Meme',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };
  const { data: ugcUser } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser,
  });
  const navigateToAddMemes = (images) => {
    navigation.navigate('UGC', {
      screen: 'AddTag',
      params: { images },
    });
  };
  const navigateToCreateHandle = () => {
    createHandleRef.current?.present();
  };

  const onPressPlusIcon = () => {
    if (!ugcUser) {
      return;
    }
    if (ugcUser.type === 'UGC_FEATURED_CREATOR') {
      if (ugcUser.handleName) {
        navigateToMemeProfile();
      } else {
        ugcSheetRef.current?.present();
      }
    } else if (ugcUser.type === 'UGC_NORMAL_CREATOR') {
      if (!config?.ugcTncAccepted) {
        navigation.navigate('UGC', { screen: 'TnC' });
      } else {
        navigateToMemeProfile();
      }
    }
  };

  return (
    <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <HeaderProfileButton onPress={navigateToProfileScreen} />
          <View style={styles.headerText}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              Schmooze
            </OutlinedText>
          </View>

          <TopNavIconButton
            icon={<PlusIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={onPressPlusIcon}
          />

          <TopNavIconButton
            icon={
              <Image
                source={require('@assets/images/meme-swipe-screen/sparkles.webp')}
                style={styles.headerIcon}
              />
            }
            onPress={navigateToMemePreferencesScreen}
          />
        </View>

        <View style={styles.contentWrapper}>
          <Show when={!isAppAvailabilityStatusLoading}>
            <Show
              fallback={<InviteCard />}
              when={!!appAvailabilityStatus?.isLaunched}
            >
              <ContentContainer />
            </Show>
          </Show>
        </View>
      </View>
      <BottomSheet ref={ugcSheetRef}>
        <MemeOfficerCard
          navigateToAddMemes={navigateToAddMemes}
          navigateToCreateHandle={navigateToCreateHandle}
          navigateToMemeProfile={navigateToMemeProfile}
          parent="meme swipe"
          user={ugcUser!}
        />
      </BottomSheet>
      <BottomSheet ref={createHandleRef} snapPoints={['100%']}>
        <CreateHandleBottomSheet
          closeBottomSheet={() => createHandleRef.current?.dismiss()}
          onSuccess={() => createHandleRef.current?.dismiss()}
        />
      </BottomSheet>
    </MemeShareSheetProvider>
  );
};

const ContentContainer = () => {
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];
  const queryClient = useQueryClient();
  let backgroundTime = new Date();
  const { data: matchEquationData } = useMatchEquationQuery();
  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }

      if (
        getCanFetchMoreMatches(
          MemeSwipeCountManager.swipeCount + 1,
          matchEquationData?.equation ?? [15, 10]
        )
      ) {
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.MatchUsers(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });

  AppState.addEventListener('change', (status) => {
    if (status === 'active') {
      if (new Date().getTime() - backgroundTime.getTime() > 1000 * 60 * 2) {
        console.log('refetching');
        queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
        queryClient.invalidateQueries({
          queryKey: QueryKeyGenerator.SwipeableMemes(),
        });
      }
    } else {
      backgroundTime = new Date();
    }
  });

  const isEmptyAndLoading = (dataList?.length ?? 0) === 0 && isFetching;

  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const swipeHandler = (args: {
    action: MemeSwipeAction;
    data: MemeSwipeableItem | PromoSwipeableItem;
    shownAt: Date;
  }) => {
    switch (args.action) {
      // TODO: Handle bookmark case.
      case 'SCHMOOZE':
      case 'SNOOZE':
        mutate({
          action: args.action === 'SCHMOOZE' ? 'right' : 'left',
          bucket: args.data.bucket,
          isPromoItem: args.data.isPromo,
          memeId: args.data.id,
          meta: args.data.meta,
          shownAt: args.shownAt,
          tags: args.data.tags,
        });
        break;
      case 'SHARE':
        if (!args.data.isPromo) {
          showMemeShareSheet({
            id: args.data.id,
            shareUrl: args.data.shareUrl,
            type: args.data.type,
          });
        }
        break;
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
            onSharePress={showMemeShareSheet}
            onSwipe={swipeHandler}
          />
        </Show>
      </Show>
    </>
  );
};

export default MemeSwipeScreen;
