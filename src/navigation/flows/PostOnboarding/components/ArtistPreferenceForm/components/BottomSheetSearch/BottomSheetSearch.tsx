import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { SearchBar, SearchBarRef, Show, StyledText } from '@components';

import { useArtistSearchQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, TileProps } from './types';

const BottomSheetSearchBar = ({ selectedItems, onAdd }: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchTermNotEmpty = searchTerm.length > 0;

  const searchBarRef = useRef<SearchBarRef>(null);

  const {
    data: artistList,
    isLoading,
    isError,
  } = useArtistSearchQuery({ searchTerm, keepPreviousData: true });
  const hasSearchResults = !isLoading && !isError && artistList.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;
  const renderItem = useCallback(
    ({ item }) => {
      const addMediaItemAndCloseMenu = () => {
        onAdd({ ...item, selectedFrom: 'search' });
        searchBarRef.current?.clear();
      };

      return (
        <Tile
          isSelected={selectedItems.has(item.externalId)}
          name={item.name}
          posterUrl={item.thumbnailUrl}
          onPress={addMediaItemAndCloseMenu}
        />
      );
    },
    [onAdd, selectedItems]
  );

  return (
    <>
      <SearchBar
        ref={searchBarRef}
        placeholder="Search & add artists"
        onChangeText={setSearchTerm}
      />
      <Show when={isSearchResultsVisible}>
        <View style={styles.searchResultsWrapper}>
          <View style={styles.searchMenuWrapper}>
            <FlatList
              data={artistList}
              keyboardShouldPersistTaps="handled"
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Show>
    </>
  );
};

const Tile = ({ name, posterUrl, onPress, isSelected }: TileProps) => {
  const onActualPress = () => {
    console.log('touched');
    if (onPress) {
      onPress();
    }
  };
  return (
    <Pressable style={styles.tile} onPress={onActualPress}>
      <FastImage
        resizeMode="cover"
        source={{ uri: posterUrl, cache: 'immutable' }}
        style={styles.tilePoster}
      />

      <View style={styles.tileLabelWrapper}>
        <StyledText style={styles.tileLabel} variant="b1-m">
          {name}
        </StyledText>
      </View>
      <FastImage
        resizeMode="contain"
        source={
          isSelected
            ? require('@images/common/GreenTick.webp')
            : require('@assets/images/common/add-button-icon.webp')
        }
        style={{
          aspectRatio: 1,
          width: dimensions[6],
        }}
      />
    </Pressable>
  );
};

export default BottomSheetSearchBar;
