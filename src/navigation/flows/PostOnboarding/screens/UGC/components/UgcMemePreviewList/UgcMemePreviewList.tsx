import { Animated, FlatList, Platform } from 'react-native';
import { Props } from './types';
import { forwardRef } from 'react';
import {
  gutter,
  calculateItemWitdh,
} from '../../screens/UgcMemePreview/gridCalculator';
import styles from './styles';
import { NewUgcMeme } from '@types';
import SingleMeme from '../SingleMeme';

const itemWidth = calculateItemWitdh(20, 8);

const UgcMemePreviewList = forwardRef<FlatList, Props>(
  ({ ugcMemes, currentIndex, onScroll, handleLoadMore }, flatlistRef) => {
    const renderTile = ({
      item,
      index,
    }: {
      item: NewUgcMeme;
      index: number;
    }) => {
      return (
        <SingleMeme
          item={item}
          itemGap={gutter}
          itemWidth={itemWidth}
          shouldPlayVideo={currentIndex === index}
        />
      );
    };
    return (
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
    );
  }
);

export default UgcMemePreviewList;
