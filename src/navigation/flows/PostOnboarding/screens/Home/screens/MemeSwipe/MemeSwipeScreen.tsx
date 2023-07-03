import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { Show, OutlinedText, TopNavIconButton } from '@components';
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
  useMatchEquationQuery,
  useSwipeableContent,
  useSwipeContentMutation,
} from '@hooks';

import { MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';

import { dimensions } from '@foundation';
import styles from './styles';

import type { ContentContainerProps, MemeSwipeAction, Props } from './types';
import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const {
    data: appAvailabilityStatus,
    isLoading: isAppAvailabilityStatusLoading,
  } = useAppAvailabilityStatusQuery({});
  // const { data: forceUpdate } = useForceUpdateQuery();

  // useEffect(() => {
  //   if (forceUpdate ?? false) {
  //     Alert.alert(
  //       'Alert Title',
  //       'My Alert Msg',
  //       [{ text: 'Update', onPress: () => console.log('OK Pressed') }],
  //       { cancelable: false, onDismiss: () => console.log('dismissed'), }
  //     );
  //   }
  // }, [forceUpdate]);

  const navigateToProfileScreen = () =>
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
  const navigateToMemePreferencesScreen = () =>
    navigation.navigate('MemePreferences');
  const navigateToMatchSuggestionsTab = () =>
    navigation.navigate('SchmoozedYouMatches');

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
              <ContentContainer
                onMatchWidgetPress={navigateToMatchSuggestionsTab}
              />
            </Show>
          </Show>
        </View>
      </View>
    </MemeShareSheetProvider>
  );
};

const ContentContainer = ({ onMatchWidgetPress }: ContentContainerProps) => {
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];
  const queryClient = useQueryClient();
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
          showMemeShareSheet(args.data);
        }
        break;
    }
  };

  // TODO: Add error fallback
  return (
    <>
      <MatchWidgetVisibilityDetector>
        <Pressable onPress={onMatchWidgetPress}>
          <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
        </Pressable>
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
