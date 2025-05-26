import { Animated, Dimensions, Platform, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import Header from '../Header';
import Footer from '../Footer';
import { Props } from './types';
import SingleMeme from '../../../UGC/components/SingleMeme';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;

const UgcMemes = ({
  memes,
  index,
  onTapClose,
  showCompliment,
  onTapCompliment,
}: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const firstTimeRef = useRef(true);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (!viewableItems.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedIndex(viewableItems[0].index);
  }, []);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (index > 0) {
      timeout = setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [index]);

  useEffect(() => {
    if (memes.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [memes, index]);

  const renderTile = ({ item, index: currentIndex }) => (
    <View style={styles.cardWrapper}>
      <SingleMeme
        contentBlurhash={item.contentBlurhash}
        hasAudio={item.hasAudio}
        itemWidth={itemWidth}
        mediaType={item.mediaType}
        shouldPlayVideo={currentIndex === index}
        url={item.url}
      />
    </View>
  );

  const onTapBackward = () => {
    flatlistRef.current?.scrollToOffset({
      animated: true,
      offset: (itemWidth + gap) * (selectedIndex - 1),
    });
  };

  const onTapForward = () => {
    flatlistRef.current?.scrollToOffset({
      animated: true,
      offset: (itemWidth + gap) * (selectedIndex + 1),
    });
  };

  const onClickcompliment = () => {
    onTapCompliment(selectedIndex);
  };

  return (
    <View style={styles.wrap}>
      <Header
        title={`${selectedIndex + 1}/${memes.length} memes`}
        onTapClose={onTapClose}
      />
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={memes}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
      <Footer
        currentIndex={selectedIndex}
        showCompliment={showCompliment}
        totalItem={memes.length}
        onTapBackward={onTapBackward}
        onTapCompliment={onClickcompliment}
        onTapForward={onTapForward}
      />
    </View>
  );
};

export default UgcMemes;

/*
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useFetchOtherUserUgcMemes } from '@hooks';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { UgcMemePreviewList } from '../UGC/components';
import { FooterType } from './components/Footer/types';

const MyMemesPreview = ({ navigation, route }: Props) => {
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

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const index = route.params.index;

  return (
    <View style={styles.wrapper}>
      <View style={wrapperStyles}>
        <Header
          navigateToPreviousScreen={navigateToPrevScreen}
          text={`${currentIndex + 1} of ${totalMemes} Memes`}
        />
      </View>
      <View style={styles.innerWrapper}>
        <UgcMemePreviewList
          currentIndex={currentIndex}
          handleLoadMore={handleLoadMore}
          initialIndex={index}
          setCurrentIndex={setCurrentIndex}
          ugcMemes={ugcMemes}
        />
      </View>
      <Footer
        currentIndex={currentIndex}
        footerType={footerType}
        memes={ugcMemes}
        profileNudgePrompted={route.params.profileNudgePrompted}
      />
    </View>
  );
};

export default MyMemesPreview;
*/
