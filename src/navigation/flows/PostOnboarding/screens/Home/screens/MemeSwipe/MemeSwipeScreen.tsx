import { Image, Pressable, View } from 'react-native';
import { useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { Show } from '@components';
import { CardStack, HeaderMenuButton, MemeLoadingFallback } from './components';
import { HeaderProfileButton } from '../../components';

import { useSwipeableContent, useSwipeContentMutation } from '@hooks';
import { useQueryClient } from '@providers';

import { MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { CardStackContainerProps, MemeSwipeAction, Props } from './types';
import MatchWidget from './components/MatchWidget/MatchWidget';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  const goToMatchesScreen = () => {
    navigation.navigate('MatchSuggestions');
  };

  const swipeRef = useRef<number>(0);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={goToProfileScreen} />
        <Image
          source={require('@images/common/logo.webp')}
          style={styles.logo}
        />
        <HeaderMenuButton />
      </View>

      <View style={styles.contentWrapper}>
        {/* <MatchWidget /> */}
        <CardStackContainer
          goToMatchesScreen={goToMatchesScreen}
          swipeRef={swipeRef}
        />
      </View>
    </View>
  );
};

const CardStackContainer = ({
  swipeRef,
  goToMatchesScreen,
}: CardStackContainerProps) => {
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataQueue = data ? data.get('queue') : null;

  const queryClient = useQueryClient();
  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if ((dataQueue?.length ?? 0) <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }

      if (getCanFetchMoreMatches(MemeSwipeCountManager.swipeCount + 1)) {
        queryClient.invalidateQueries({
          exact: true,
          queryKey: QueryKeyGenerator.MatchUsers(),
        });
      }

      MemeSwipeCountManager.increment();
    },
  });

  const isEmptyAndLoading = (dataQueue?.length ?? 0) === 0 && isFetching;

  const dailyLimitExhausted =
    dataQueue?.first?.bucket === 'user_per_day_exhaustion';

  const swipeHandler = (args: {
    action: MemeSwipeAction;
    memeId: number;
    shownAt: Date;
  }) => {
    const swipedMeme = dataQueue?.first;
    if (!swipedMeme) {
      return;
    }

    swipeRef.current += 10;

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
    }
  };

  // TODO: Add error fallback
  return (
    <>
      <Pressable onPress={goToMatchesScreen}>
        <MatchWidget outOfMemes={dailyLimitExhausted} swipeRef={swipeRef} />
      </Pressable>
      <Show when={!isError}>
        <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
          <CardStack itemsData={dataQueue!} onSwipe={swipeHandler} />
        </Show>
      </Show>
    </>
  );
};

export default MemeSwipeScreen;
