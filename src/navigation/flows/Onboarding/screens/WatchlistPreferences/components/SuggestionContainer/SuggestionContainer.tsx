import { useState } from 'react';
import { View } from 'react-native';

import { ShuffleIcon, StyledText, TopNavIconButton } from '@components';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import SuggestionItems from '../SuggestionItems';
import { WatchlistItem } from '@types';

import type { Props } from './types';
import Toast from 'react-native-toast-message';
const itemsPerPage = 4;

/**
 * SuggestionContainer component.
 * Displays a container with suggested items and allows adding them to a list.
 * @param onAdd - Function to call when an artist is added.
 * @param items - List of already added items.
 */
const SuggestionContainer = ({ onAdd, items }: Props) => {
  const { data: watchList } = useFetchInitData({
    select: (data) => data.suggestedInterests.watchlist,
  });
  const [startIndex, setStartIndex] = useState(0);
  const endIndex = startIndex + itemsPerPage;
  const [currentItems, setCurrentItems] = useState(
    watchList ? watchList.slice(startIndex, endIndex) : []
  );

  if (!watchList) return null;

  const handleShuffle = () => {
    const newStartIndex = (startIndex + itemsPerPage) % watchList.length;
    const newEndIndex = newStartIndex + itemsPerPage;
    setStartIndex(newStartIndex);
    setCurrentItems(watchList.slice(newStartIndex, newEndIndex));
  };

  const onClickItem = (item: WatchlistItem) => {
    if (items.size === 4) {
      Toast.show({
        text1: 'You have already added 4 artists',
        type: 'warningToast',
      });
      return;
    }
    const musicKeysMap = Array.from(items.keys());
    if (musicKeysMap.includes(item.externalId)) {
      Toast.show({
        text1: 'You have already added this artist',
        type: 'warningToast',
      });
      return;
    }
    const artistsCopy = [...currentItems];
    const indexToReplace = currentItems.findIndex(
      (artist) => artist.externalId === item.externalId
    );
    artistsCopy[indexToReplace] = watchList[endIndex];

    watchList.push(item);
    onAdd(item);
    setCurrentItems(artistsCopy);
    setStartIndex(startIndex + 1);
  };

  return (
    <View style={styles.suggestionWrapper}>
      <View style={styles.suggestionTopBar}>
        <StyledText style={styles.suggestionHeader}>
          💡 Pick through suggestion
        </StyledText>
        <TopNavIconButton icon={<ShuffleIcon />} onPress={handleShuffle} />
      </View>
      <View style={styles.suggestionBody}>
        <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
          Select movies/shows you like
        </StyledText>
        <SuggestionItems
          items={currentItems}
          maxItemsCount={itemsPerPage}
          onClick={onClickItem}
        />
      </View>
    </View>
  );
};

export default SuggestionContainer;
