import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { FlatList } from 'react-native-gesture-handler';

import {
  OuterShadowView,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';

import { useSearchTagsQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const SearchTagSheet = ({ onAdd, categoryId, searchType }: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchTermNotEmpty = searchTerm.length > 0;
  let placeholder = '';
  switch (searchType) {
    case 'backend':
      placeholder = 'Elonmusk, bollywood, students..';
      break;
    case 'movies':
      placeholder = 'Search & add movies / shows';
      break;
    case 'artist':
      placeholder = 'Search & add artists / band';
      break;
    case 'sports':
      placeholder = 'Search & add sports';
      break;
    default:
      break;
  }

  const searchBarRef = useRef<SearchBarRef>(null);
  console.log({ searchType });
  const searchData = useSearchTagsQuery({
    query: searchTerm,
    keepPreviousData: true,
    categoryId,
    searchType,
  });
  const hasSearchResults =
    !searchData.isLoading && !searchData.isError && searchData.data.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  return (
    <View style={{ paddingHorizontal: 20 }}>
      <StyledText
        style={{ textAlign: 'center', marginVertical: 20 }}
        variant="h3"
      >
        Add your tags
      </StyledText>
      <SearchBar
        ref={searchBarRef}
        placeholder={placeholder}
        onBlur={blurHandler}
        onChangeText={setSearchTerm}
        onFocus={focusHandler}
      />
      <Show when={isSearchResultsVisible}>
        <OuterShadowView>
          <View
            style={{
              maxHeight: 248,
              paddingVertical: dimensions[1],
            }}
          >
            <FlatList
              ItemSeparatorComponent={Divider}
              contentContainerStyle={styles.searchMenuList}
              data={searchData.data}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const addMediaItemAndCloseMenu = () => {
                  onAdd(transformItemToCamelcase(item));
                  searchBarRef.current?.clear();
                };
                return (
                  <Tile name={item.name} onPress={addMediaItemAndCloseMenu} />
                );
              }}
            />
          </View>
        </OuterShadowView>
      </Show>
    </View>
  );
};

const Divider = () => {
  return <View style={styles.divider} />;
};

const Tile = ({ name, onPress }) => {
  return (
    <Pressable style={styles.tile} onPress={onPress}>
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

export default SearchTagSheet;

const transformItemToCamelcase = (item) => {
  return {
    id: item.id,
    name: item.name,
    type: item.type,
    typeMeta: item.type_meta,
    isSelected: item.isSelected,
    categoryId: item.categoryId,
  };
};
