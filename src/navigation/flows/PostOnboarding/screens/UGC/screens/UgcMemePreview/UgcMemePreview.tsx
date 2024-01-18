import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import FastImage from 'react-native-fast-image';
import { Image } from 'react-native';
import { useFetchUgcMemes } from '@hooks';
import { UgcMeme } from '@types';

const { width } = Dimensions.get('window');
const n = 8;
const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = n * smallW + (n - 1) * gutter;
const gap = gutter;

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
  const getItemLayout = useCallback((data, index) => {
    return {
      length: itemWidth + gap,
      offset: (itemWidth + gap) * index,
      index,
    };
  }, []);
  const index = route.params.index;

  useEffect(() => {
    if (index > 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: false,
          offset: (itemWidth + gap) * index,
        });
      }, 10);
    }
  }, [index]);

  const renderTile = ({ item }: { item: UgcMeme; index: number }) => (
    <View style={styles.item}>
      <Image
        blurRadius={50}
        resizeMode="cover"
        source={{ uri: item.url }}
        style={[StyleSheet.absoluteFillObject, styles.image]}
      />
      <FastImage
        resizeMode="contain"
        source={{ uri: item.url }}
        style={styles.image}
      />
    </View>
  );
  return (
    <View style={styles.wrapper}>
      <View style={wrapperStyles}>
        <Header
          index={currentIndex + 1}
          navigateToPreviousScreen={navigateToPreviousScreen}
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
          getItemLayout={getItemLayout}
          keyboardShouldPersistTaps="handled"
          renderItem={renderTile}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth + gap}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          onScroll={onScroll}
        />
      </View>
      <Footer />
    </View>
  );
};

export default UgcMemePreview;
