import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { OutlinedText, Show } from '@components';
import {
  CardStack,
  HeaderMenuButton,
  MatchWidget,
  MemeLoadingFallback,
} from './components';
import { HeaderProfileButton } from '../../components';

import { useSwipeableContent, useSwipeContentMutation } from '@hooks';
import { useQueryClient } from '@providers';

import { MemeSwipeCountManager } from '@managers';
import { getCanFetchMoreMatches, QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import styles from './styles';
import { dimensions } from '@foundation';

import type { ContentContainerProps, MemeSwipeAction, Props } from './types';
import useOpStatusQuery from '@hooks/userDetails/useOpStatusQuery';
import { InviteCard } from './components/InviteCard';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { data: opStatus } = useOpStatusQuery({});
  const goToProfileScreen = () => {
    // TODO: Reset to UserProfileOverview
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
  };

  const navigateToMatchSuggestionsTab = () => {
    navigation.navigate('MatchSuggestions');
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={goToProfileScreen} />
        <View style={styles.headingWrapper}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Schmooze
          </OutlinedText>
        </View>
        <HeaderMenuButton />
      </View>

      <View style={styles.contentWrapper}>
        <Show fallback={<InviteCard />} when={!opStatus?.is_launched}>
          <ContentContainer
            onMatchWidgetPress={navigateToMatchSuggestionsTab}
          />
        </Show>
        {/* <InviteCard /> */}
      </View>
    </View>
  );
};

const ContentContainer = ({ onMatchWidgetPress }: ContentContainerProps) => {
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataQueue = data ? data.queue : null;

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

        primitiveStorage.set(
          MetaInfoStorageKeys.HasSwipedForFirstMatches,
          true
        );
      }

      MemeSwipeCountManager.increment();
    },
  });

  const isEmptyAndLoading = (dataQueue?.length ?? 0) === 0 && isFetching;

  const swipeHandler = (args: {
    action: MemeSwipeAction;
    memeId: number;
    shownAt: Date;
  }) => {
    const swipedMeme = dataQueue?.first;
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
    }
  };

  // TODO: Add error fallback
  return (
    <>
      <Pressable onPress={onMatchWidgetPress}>
        <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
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
