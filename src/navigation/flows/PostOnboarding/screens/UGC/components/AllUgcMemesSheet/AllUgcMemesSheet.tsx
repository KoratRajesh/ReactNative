import { useCallback, useMemo, useRef } from 'react';
import { View, Animated, FlatList, Pressable } from 'react-native';

import { useFetchOtherUserUgcMemes } from '@hooks';

import type { Props } from './types';
import { StyledText } from '@components';
import styles from './styles';
import { capitalizeFirstLetter } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import UgcSingleMeme from '../../screens/MemeProfile/components/UgcSingleMeme';
import { MatchSuggestionScreenNavigationProp } from '../../../MatchSuggestion/screens/SuggestionScreen/types';
import { useNavigation } from '@react-navigation/native';
const overAllMargin = 4;
const AllUgcMemesSheet = ({ title, otherUserId, variant }: Props) => {
  const {
    data: memes,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFetchOtherUserUgcMemes({ otherUserId }); // replace it with user id
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();

  const flatlistRef = useRef<FlatList>(null);
  const ugcMemes = useMemo(() => {
    if (!memes) return [];
    return memes.pages.flatMap((page) => page.profileUgcMemes.items);
  }, [memes]);

  const navigateToMemesPreview = useCallback(
    (index: number) => {
      navigation.navigate('MyMemesPreview', {
        otherUserId,
        index,
        flow: variant === 'green' ? 'pendingMatch' : 'schmoozedYou',
      });
    },
    [navigation, otherUserId, variant]
  );

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const renderItem = ({ item, index }) => {
    return (
      <Pressable onPress={() => navigateToMemesPreview(index)}>
        <UgcSingleMeme index={index} item={item} showFooter={false} />
      </Pressable>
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
