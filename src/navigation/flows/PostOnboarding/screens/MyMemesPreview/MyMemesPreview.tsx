import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useFetchOtherUserUgcMemes } from '@hooks';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { UgcMemePreviewList } from '../UGC/components';
import {
  calculateItemWitdh,
  gutter,
} from '../UGC/screens/UgcMemePreview/gridCalculator';
import { FooterType } from './components/Footer/types';

const itemWidth = calculateItemWitdh(20, 8);
const MyMemesPreview = ({ navigation, route }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const { top } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(route.params.index);
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const footerType: FooterType = `${route.params.flow}_compliment`;

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useFetchOtherUserUgcMemes({ otherUserId: route.params.otherUserId });
  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.profileUgcMemes.items);
  }, [memesData]);
  const totalMemes = useMemo(() => {
    if (!memesData) return 0;
    return memesData.pages[0].profileUgcMemes.totalCount;
  }, [memesData]);

  const navigateToPrevScreen = useCallback(() => {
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
  return (
    <View style={styles.wrapper}>
      <View style={wrapperStyles}>
        <Header
          navigateToPreviousScreen={navigateToPrevScreen}
          text={`${currentIndex + 1} of ${totalMemes}`}
        />
      </View>
      <View style={styles.innerWrapper}>
        <UgcMemePreviewList
          ref={flatlistRef}
          currentIndex={currentIndex}
          handleLoadMore={handleLoadMore}
          ugcMemes={ugcMemes}
          onScroll={onScroll}
        />
      </View>
      <Footer
        currentIndex={currentIndex}
        footerType={footerType}
        meme={ugcMemes[currentIndex]}
      />
    </View>
  );
};

export default MyMemesPreview;
