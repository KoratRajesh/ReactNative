import * as Haptics from 'expo-haptics';

import { Dimensions, Platform, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Animated } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import Footer from '../Footer';
import Header from '../Header';
import { Props } from './types';
import styles from './styles';

const { width } = Dimensions.get('window');
const itemWidth = width - 128;
const gap = 17;

const Bingelist = ({
  bingeList = [],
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
    if (bingeList.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [bingeList, index]);

  const renderTile = ({ item }) => (
    <FastImage source={{ uri: item }} style={styles.item} />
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
        title={`${selectedIndex + 1}/${bingeList.length} bingelist`}
        onTapClose={onTapClose}
      />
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
      <Footer
        currentIndex={selectedIndex}
        showCompliment={showCompliment}
        showSendMessage={showSendMessage}
        totalItem={bingeList.length}
        onTapBackward={onTapBackward}
        onTapCompliment={onClickcompliment}
        onTapForward={onTapForward}
        onTapSendReply={() => onTapSendReply?.(selectedIndex)}
      />
    </View>
  );
};

export default Bingelist;
