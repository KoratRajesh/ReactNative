import { useState } from 'react';
import { Keyboard, View } from 'react-native';

import { ShuffleIcon, StyledText, TopNavIconButton } from '@components';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import SuggestionItems from '../SuggestionItems';
import { Artist } from '@types';

import type { Props } from './types';
import Toast from 'react-native-toast-message';
const artistsPerPage = 4;

/**
 * SuggestionContainer component.
 * Displays a container with suggested artists and allows adding them to a list.
 * @param onAdd - Function to call when an artist is added.
 * @param items - List of already added artists.
 */
const SuggestionContainer = ({ onAdd, items }: Props) => {
  const { data: artists } = useFetchInitData({
    select: (data) => data.suggestedInterests.artists,
  });
  const [startIndex, setStartIndex] = useState(0);
  const endIndex = startIndex + artistsPerPage;
  const [currentArtists, setCurrentArtists] = useState(
    artists ? artists.slice(startIndex, endIndex) : []
  );

  if (!artists) return null;

  const handleShuffle = () => {
    Keyboard.dismiss();
    const newStartIndex = (startIndex + artistsPerPage) % artists.length;
    const newEndIndex = newStartIndex + artistsPerPage;
    setStartIndex(newStartIndex);
    setCurrentArtists(artists.slice(newStartIndex, newEndIndex));
  };

  const onClickItem = (item: Artist) => {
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
    const artistsCopy = [...currentArtists];
    const indexToReplace = currentArtists.findIndex(
      (artist) => artist.externalId === item.externalId
    );
    artistsCopy[indexToReplace] = artists[endIndex];

    artists.push(item);
    onAdd(item);
    setCurrentArtists(artistsCopy);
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
          Select artists you like
        </StyledText>
        <SuggestionItems
          items={currentArtists}
          maxItemsCount={artistsPerPage}
          onClick={onClickItem}
        />
      </View>
    </View>
  );
};

export default SuggestionContainer;
