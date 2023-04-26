import { Image, View, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { Show } from '@components';
import { CardStack, HeaderMenuButton, MemeLoadingFallback } from './components';
import { HeaderProfileButton } from '../../components';

import { useSwipeableContent, useSwipeContentMutation } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { CardStackProps, MemeSwipeAction, Props } from './types';
import MemeShareSheet from '../../../MemeShare/MemeShareSheet';
import { useContext, useEffect, useState } from 'react';
import { MemeSwipeableItem } from '@types';
import { MemeSheetContext } from '../../../MemeShare/providers/ShareProvider';

const MIN_MEMES_COUNT: number =
  Constants.expoConfig?.extra?.renderedSwipeableMemesCount;

const MemeSwipeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [currentMeme, setCurrentMeme] = useState<MemeSwipeableItem>();
  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };
  const { bottomSheetRef } = useContext(MemeSheetContext);

  useEffect(() => {
    const backAction = () => {
      bottomSheetRef?.current?.close();

      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );
    return () => backHandler.remove();
  }, [bottomSheetRef]);
  useEffect(() => {
    if (currentMeme !== null) {
      bottomSheetRef?.current?.present();
    }
  }, [currentMeme, bottomSheetRef]);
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
        <CardStackContainer
          shareCallback={(item) => {
            setCurrentMeme(item);
          }}
        />
      </View>
      <MemeShareSheet
        ref={bottomSheetRef}
        meme={currentMeme}
        onDismissSheet={() => setCurrentMeme(undefined)}
      />
    </View>
  );
};

const CardStackContainer = ({ shareCallback }: CardStackProps) => {
  const { data, isError, isFetching, refetch } = useSwipeableContent();
  const dataQueue = data ? data.get('queue') : null;

  const { mutate } = useSwipeContentMutation({
    onMutate: () => {
      if ((dataQueue?.length ?? 0) <= MIN_MEMES_COUNT && !isFetching) {
        refetch();
      }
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
      case 'SHARE':
        shareCallback(swipedMeme as MemeSwipeableItem);
        break;
    }
  };

  // TODO: Add error fallback
  return (
    <Show when={!isError}>
      <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
        <CardStack
          itemsData={dataQueue!}
          onPressShare={shareCallback}
          onSwipe={swipeHandler}
        />
      </Show>
    </Show>
  );
};

export default MemeSwipeScreen;
