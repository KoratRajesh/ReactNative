import { Dimensions, Platform, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { useCallback, useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { Compliment, RegisteredWatchlistItem } from '@types';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { Animated } from 'react-native';
import { useUpdateComplimentData } from '../../hooks';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;

const Bingelist = ({ bingeList, index }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const { updateComplimentData } = useUpdateComplimentData();
  const firstTimeRef = useRef(true);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const setComplimentData = useCallback(
    (currentItem: RegisteredWatchlistItem) => {
      if (!currentItem) return;
      const { id, thumbnailUrl } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id,
          url: thumbnailUrl,
        },
        section: 'WATCHLIST',
        version: 2,
        meta: {
          watchlist: {
            id,
            url: thumbnailUrl,
          },
        },
      };
      updateComplimentData(compliment);
    },
    [updateComplimentData]
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length > 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      if (!viewableItems.length) return;
      const currentItem = viewableItems[0].item as RegisteredWatchlistItem;
      if (!currentItem) return;

      setComplimentData(currentItem);
    },
    [setComplimentData]
  );

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    console.log({ timeout: 'timeout watchlist' });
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
    if (bingeList.length > 0 && firstTimeRef.current) {
      setComplimentData(bingeList[index]);
      firstTimeRef.current = false;
    }
  }, [bingeList, index, setComplimentData]);

  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage
        source={{ uri: item.thumbnailUrl }}
        style={{
          width: itemWidth,
          aspectRatio: 1 / 1.5,
          borderRadius: 12,
        }}
      />
    </View>
  );

  return (
    <View style={{ gap: 12, flex: 1 }}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={bingeList}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

export default Bingelist;
