import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { IconButton, Show, Stack, WavyTopContainer } from '@components';
import { CardStack, HeaderProfileButton } from './components';

import { useSwipeableContentQueue, useSwipeContentMutation } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { MemeSwipeAction } from './types';

const MIN_MEMES_COUNT = Constants.expoConfig.extra
  .renderedSwipeableMemesCount as number;

const MemeSwipeScreen = () => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const footerStyle = {
    paddingBottom: Math.max(bottom, dimensions[8]),
    paddingTop: dimensions[3],
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Stack gap={dimensions[4]} style={styles.innerWrapper}>
        <View style={styles.header}>
          <HeaderProfileButton />

          <Image
            source={require('@images/common/logo.webp')}
            style={styles.logo}
          />

          {/* TODO: Add press listener */}
          <IconButton
            icon={
              <Image
                source={require('@assets/images/meme-swipe-screen/sparkles.webp')}
                style={styles.headerRightButtonIcon}
              />
            }
          />
        </View>

        <View style={styles.contentWrapper}>
          <CardStackContainer />
        </View>
      </Stack>

      <WavyTopContainer style={footerStyle} />
    </View>
  );
};

const CardStackContainer = () => {
  // TODO: Add logic to fetch memes in background when less than 5 memes available.
  const { data, isFetching, refetch } = useSwipeableContentQueue();
  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if (data.length <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }
    },
  });

  const isEmptyAndLoading = !data?.length && isFetching;

  const swipeHandler = (args: {
    action: MemeSwipeAction;
    memeId: number;
    shownAt: Date;
  }) => {
    if (!data) {
      return;
    }

    const swipedMeme = data.first;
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

  // TODO: Add loading fallback
  return (
    <Show when={!isEmptyAndLoading}>
      <CardStack itemsData={data} onSwipe={swipeHandler} />
    </Show>
  );
};

export { MemeSwipeScreen };
