import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Portal } from '@gorhom/portal';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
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

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  // const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    // shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    // shouldHandleKeyboardEvents.value = false;
  };

  return (
    <>
      <SearchBar
        ref={searchBarRef}
        autoFocus
        placeholder="Search & add artists"
        onBlur={blurHandler}
        onChangeText={setSearchTerm}
        onFocus={focusHandler}
      />
      <Show when={isSearchResultsVisible}>
        <Portal hostName="artistSearchMenu">
          <View style={styles.searchMenuWrapper}>
            <View style={[styles.searchMenu, styles.searchMenuContainer]}>
              <FlatList
                ItemSeparatorComponent={Divider}
                contentContainerStyle={styles.searchMenuList}
                data={artistList}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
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
                }}
              />
            </View>
          </View>
        </Portal>
      </Show>
    </>
  );
};

const Divider = () => {
  return <View style={styles.divider} />;
};

const Tile = ({ name, posterUrl, onPress }: TileProps) => {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <FastImage
        resizeMode="cover"
        source={{ uri: posterUrl, cache: 'web' }}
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
