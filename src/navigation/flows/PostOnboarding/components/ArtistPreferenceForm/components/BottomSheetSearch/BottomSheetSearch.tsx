import { useCallback, useContext, useEffect, useRef } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { SearchBar, SearchBarRef, Show, StyledText } from '@components';

import { useArtistSearchQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, TileProps } from './types';
import {
  SearchTermSetterContext,
  SearchTermValueContext,
} from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import ItemRow from '../ItemRow';
import { UnregisteredArtist } from '@types';

const BottomSheetSearchBar = ({
  selectedItems,
  onAdd,
  maxItemsCount,
  onRemove,
}: Props) => {
  const setSearchTerm = useContext(SearchTermSetterContext);
  const searchTerm = useContext(SearchTermValueContext);
  const isSearchTermNotEmpty = searchTerm.length > 0;

  const searchBarRef = useRef<SearchBarRef>(null);

  const handleTermChange = (text: string) => {
    if (setSearchTerm) {
      setSearchTerm(text);
    }
  };

  const {
    data: artistList,
    isLoading,
    isError,
  } = useArtistSearchQuery({ searchTerm, keepPreviousData: true });
  const hasSearchResults = !isLoading && !isError && artistList.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;
  const renderItem = useCallback(
    ({ item }: { item: UnregisteredArtist }) => {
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
  const hasListReachedLimit = selectedItems.size === maxItemsCount;

  useEffect(() => {
    const listener = Keyboard.addListener('keyboardDidHide', () => {
      if (searchBarRef.current) {
        searchBarRef.current.clear();
      }
    });
    return () => listener.remove();
  }, []);

  return (
    <>
      <Show when={!hasListReachedLimit}>
        <SearchBar
          ref={searchBarRef}
          placeholder="Search & add artists / band"
          onChangeText={handleTermChange}
        />
      </Show>
      <ItemRow
        items={selectedItems}
        maxItemsCount={maxItemsCount}
        onPress={() => searchBarRef.current?.focus()}
        onRemove={onRemove}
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
    if (onPress) {
      onPress();
    }
  };
  return (
    <Pressable style={styles.tile} onPress={onActualPress}>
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
