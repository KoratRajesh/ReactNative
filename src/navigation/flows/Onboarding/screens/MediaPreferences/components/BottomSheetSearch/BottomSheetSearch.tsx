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
      console.log(item);
      const addMediaItemAndCloseMenu = () => {
        onAdd(item);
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
  console.log(isSearchResultsVisible);

  return (
    <>
      <SearchBar
        ref={searchBarRef}
        placeholder="Search & add artists"
        onChangeText={setSearchTerm}
      />
      <Show when={isSearchResultsVisible}>
        <View style={styles.searchMenuWrapper}>
          <FlatList
            data={artistList}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Show>
    </>
  );
};

const Tile = ({ name, posterUrl, onPress }: TileProps) => {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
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
        source={require('@assets/images/common/add-button-icon.webp')}
        style={{
          height: dimensions[6],
          aspectRatio: 1,
          width: dimensions[6],
        }}
      />
    </Pressable>
  );
};

export default BottomSheetSearchBar;

{
  /* <View style={styles.searchMenuWrapper}>
            <View style={[styles.searchMenu, styles.searchMenuContainer]}>
              <FlatList
                ItemSeparatorComponent={Divider}
                contentContainerStyle={styles.searchMenuList}
                data={artistList}
                keyboardShouldPersistTaps="handled"
                renderItem={renderItem}
                />
            </View>
          </View> */
}
