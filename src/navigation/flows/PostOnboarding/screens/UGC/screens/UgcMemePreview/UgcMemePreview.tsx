import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useFetchUgcMemes } from '@hooks';
import { UgcMeme } from '@types';
import { AnalyticsManager } from '@managers';

import { Props } from './types';
import styles from './styles';
import { Footer, Header, SingleMeme } from './components';
import { calculateItemWitdh, gutter } from './gridCalculator';

const itemWidth = calculateItemWitdh(20, 8);
const UgcMemePreview = ({ navigation, route }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const { top } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(route.params.index);
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useFetchUgcMemes();
  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.memes);
  }, [memesData]);

  const navigateToPreviousScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onScroll = (event) => {
    const totalWidth = event.nativeEvent.layoutMeasurement.width;
    const xPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(xPosition / totalWidth);
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const index = route.params.index;

  useEffect(() => {
    if (index > 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: false,
          offset: (itemWidth + gutter) * index,
        });
      }, 10);
    }
  }, [index]);

  const renderTile = ({ item, index }: { item: UgcMeme; index: number }) => {
    return (
      <SingleMeme
        item={item}
        itemGap={gutter}
        itemWidth={itemWidth}
        shouldPlayVideo={currentIndex === index}
      />
    );
  };
  const showMenu = useMemo(() => {
    const states = ['LIVE', 'IN_CONTENT_MODERATION'];
    const isMemeLive = states.includes(ugcMemes[currentIndex]['state']);
    return isMemeLive;
  }, [currentIndex, ugcMemes]);
  useEffect(() => {
    AnalyticsManager.registerScreen(`Expand meme-${'ugc'}`);
  }, [route.params]);
  return (
    <View style={styles.wrapper}>
      <View style={wrapperStyles}>
        <Header
          index={currentIndex + 1}
          navigateToPreviousScreen={navigateToPreviousScreen}
          showMenu={showMenu}
        />
      </View>
      <View style={styles.innerWrapper}>
        <Animated.FlatList
          ref={flatlistRef}
          disableIntervalMomentum // to scroll items one by one [VIMP]
          horizontal
          pagingEnabled
          bounces={false}
          contentContainerStyle={styles.scrollView}
          data={ugcMemes}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          keyboardShouldPersistTaps="handled"
          renderItem={renderTile}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth + gutter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          onScroll={onScroll}
        />
      </View>
      <Footer id={ugcMemes[currentIndex].ugcMemeId} />
    </View>
  );
};

export default UgcMemePreview;
