import { RefObject, useContext, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { Show, BottomSheetRef, OutlinedText } from '@components';
import {
  CardStack,
  MatchWidget,
  MatchWidgetVisibilityDetector,
  MemeLoadingFallback,
} from './components';
import { HeaderProfileButton } from '../../components';
import MemeShareSheet from '../../../MemeShare/MemeShareSheet';
import { MemeSheetContext } from '../../../MemeShare/providers/ShareProvider';
import MemeVibeIcon from './components/MemeVibeIcon';
import { InviteCard } from './components/InviteCard';

import {
  useAppAvailabilityStatusQuery,
  useMatchEquationQuery,
  useSwipeableContent,
  useSwipeContentMutation,
} from '@hooks';
import { useQueryClient } from '@providers';

import { MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';

import { dimensions } from '@foundation';
import styles from './styles';

import type { ContentContainerProps, MemeSwipeAction, Props } from './types';
import type { MemeSwipeableItem } from '@types';
import { useIsFocused } from '@react-navigation/native';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [currentMeme, setCurrentMeme] = useState<MemeSwipeableItem>();
  const {
    data: appAvailabilityStatus,
    isLoading: isAppAvailabilityStatusLoading,
  } = useAppAvailabilityStatusQuery({});

  const navigateToProfileScreen = () =>
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
  const navigateToMemePreferencesScreen = () =>
    navigation.navigate('MemePreferences');
  const navigateToMatchSuggestionsTab = () =>
    navigation.navigate('SchmoozedYouMatches');

  const { bottomSheetRef } = useContext(MemeSheetContext);
  const ref = bottomSheetRef as RefObject<BottomSheetRef>;

  useEffect(() => {
    if (currentMeme !== null) {
      bottomSheetRef?.current?.present();
    }
  }, [currentMeme, bottomSheetRef]);
  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={navigateToProfileScreen} />
        <View style={styles.headerText}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Schmooze
          </OutlinedText>
        </View>
        <MemeVibeIcon onPress={navigateToMemePreferencesScreen} />
      </View>

      <View style={styles.contentWrapper}>
        {!isAppAvailabilityStatusLoading && (
          <Show
            fallback={<InviteCard />}
            when={!!appAvailabilityStatus?.isLaunched}
          >
            <ContentContainer
              shareCallback={(item) => {
                setCurrentMeme(item);
              }}
              onMatchWidgetPress={navigateToMatchSuggestionsTab}
            />
          </Show>
        )}
      </View>
      <MemeShareSheet
        ref={ref}
        meme={currentMeme}
        onDismissSheet={() => setCurrentMeme(undefined)}
      />
    </View>
  );
};

const ContentContainer = ({
  onMatchWidgetPress,
  shareCallback,
}: ContentContainerProps) => {
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataList = data?.list ?? [];
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      // Run your function here when the screen is focused from a particular screen
      console.log('Screen is focused from the particular screen');
    }
  }, [isFocused]);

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
          matchEquationData?.equation ?? '5+7x'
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

  const swipeHandler = (args: {
    action: MemeSwipeAction;
    memeId: number;
    shownAt: Date;
  }) => {
    const swipedMeme = dataList[0];
    if (!swipedMeme) {
      return;
    }

    switch (args.action) {
      // TODO: Handle bookmark and share cases.
      case 'SCHMOOZE':
      case 'SNOOZE':
        mutate({
          action: args.action === 'SCHMOOZE' ? 'right' : 'left',
          bucket: swipedMeme.bucket,
          isPromoItem: swipedMeme.isPromo,
          memeId: swipedMeme.id,
          meta: swipedMeme.meta,
          shownAt: args.shownAt,
        });
        break;
      case 'SHARE':
        shareCallback(swipedMeme as MemeSwipeableItem);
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
            onPressShare={shareCallback}
            onSwipe={swipeHandler}
          />
        </Show>
      </Show>
    </>
  );
};

export default MemeSwipeScreen;
