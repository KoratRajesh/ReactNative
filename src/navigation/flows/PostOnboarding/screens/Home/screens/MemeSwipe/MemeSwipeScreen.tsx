import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { IconButton, Show, Stack } from '@components';
import {
  CardStack,
  HeaderProfileButton,
  MemeLoadingFallback,
} from './components';

import { useSwipeableContent, useSwipeContentMutation } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { MemeSwipeAction, Props } from './types';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const goToProfileScreen = () => navigation.navigate('UserProfileOverview');

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Stack gap={dimensions[5]} style={styles.innerWrapper}>
        <View style={styles.header}>
          <HeaderProfileButton onPress={goToProfileScreen} />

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
    </View>
  );
};

const CardStackContainer = () => {
  const { data, isFetching, refetch } = useSwipeableContent();
  const dataQueue = data ? data.get('queue') : null;

  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if ((dataQueue?.length ?? 0) <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }
    },
  });

  const isEmptyAndLoading = !dataQueue?.length && isFetching;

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

  return (
    <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
      <CardStack itemsData={dataQueue!} onSwipe={swipeHandler} />
    </Show>
  );
};

export default MemeSwipeScreen;
