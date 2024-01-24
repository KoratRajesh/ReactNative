import { useCallback, useMemo, useRef } from 'react';
import { View, Animated, FlatList } from 'react-native';

import { useFetchUgcMemes } from '@hooks';

import type { Props } from './types';
import { StyledText } from '@components';
import styles from './styles';
import { capitalizeFirstLetter } from '@utils';
import { NewMemeItem } from '../../screens/MemeProfile/components';
import AnimatedLottieView from 'lottie-react-native';
const overAllMargin = 4;
const AllUgcMemesSheet = ({ title, onPressItem }: Props) => {
  const {
    data: memes,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFetchUgcMemes();
  const flatlistRef = useRef<FlatList>(null);
  const ugcMemes = useMemo(() => {
    if (!memes) return [];

    return memes.pages.flatMap((page) => page.memes);
  }, [memes]);
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const renderItem = ({ item, index }) => {
    return (
      <NewMemeItem
        index={index}
        isSelectable={false}
        isSelected={false}
        item={item}
        onPress={onPressItem}
      />
    );
  };

  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={{ padding: 16 }}>
        {isFetchingNextPage ? (
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.loader}
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText variant="h4">{capitalizeFirstLetter(title)}</StyledText>
      </View>
      <Animated.FlatList
        ref={flatlistRef}
        scrollToOverflowEnabled
        ListFooterComponent={renderFooter}
        ListHeaderComponent={() => <View style={{ height: overAllMargin }} />}
        data={ugcMemes}
        keyExtractor={(_, index) => index.toString()}
        numColumns={2}
        renderItem={renderItem}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: overAllMargin,
          paddingBottom: 32,
        }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
      />
    </View>
  );
};

export default AllUgcMemesSheet;
