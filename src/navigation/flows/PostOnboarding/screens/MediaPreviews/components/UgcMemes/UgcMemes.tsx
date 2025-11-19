import { Animated, Dimensions, Platform, View } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import Header from '../Header';
import Footer from '../Footer';
import { Props } from './types';
import SingleMeme from '../../../UGC/components/SingleMeme';
import { useFetchOtherUserUgcMemes } from '@hooks';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;

const UgcMemes = ({
  otherUserId,
  memes = [],
  index,
  onTapClose,
  showCompliment,
  onTapCompliment,
  showSendMessage,
  onTapSendReply,
}: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const firstTimeRef = useRef(true);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const {
    data: allMemes,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFetchOtherUserUgcMemes({ otherUserId });

  const ugcMemes = useMemo(() => {
    if (!allMemes) return [];
    return allMemes.pages.flatMap((page) => page.profileUgcMemes.items);
  }, [allMemes]);

  const memeList = useMemo(() => {
    return memes.length > 0 ? memes : ugcMemes;
  }, [memes, ugcMemes]);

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
    if (memeList.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [memeList, index]);

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage && memes.length === 0) {
      fetchNextPage();
    }
  };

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
        title={`${selectedIndex + 1}/${memeList.length} memes`}
        onTapClose={onTapClose}
      />
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={memeList}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        viewabilityConfig={viewabilityConfig}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.8}
        onViewableItemsChanged={onViewableItemsChanged}
      />
      <Footer
        currentIndex={selectedIndex}
        showCompliment={showCompliment}
        showSendMessage={showSendMessage}
        totalItem={memeList.length}
        onTapBackward={onTapBackward}
        onTapCompliment={onClickcompliment}
        onTapForward={onTapForward}
        onTapSendReply={() => onTapSendReply?.(selectedIndex)}
      />
    </View>
  );
};

export default UgcMemes;
