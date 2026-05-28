import { useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import { FlatList } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';

import {
  IconButton,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';
import { debounce } from '@utils';
import { colors } from '@foundation';

import { Props } from './types';
import { useLanguageSearchQuery } from '@hooks';

const SearchLanguages = ({
  onAdd,
  onFocus,
  maxHeight,
  useAbsoluteDropdown,
}: Props) => {
  const ref = useRef<SearchBarRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const {
    data: languages = [],
    isError,
    isLoading,
  } = useLanguageSearchQuery({ searchTerm });

  const debouncedSetSearchTerm = useMemo(
    () => debounce('lang_search', setSearchTerm, 400),
    []
  );
  const hasSearchResults =
    !isLoading && !isError && (languages?.length ?? 0) > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;
  const addMediaItemAndCloseMenu = (item: string) => {
    ref.current?.clear();
    Keyboard.dismiss();
    onAdd(item);
  };

  const searchBar = (
    <SearchBar
      ref={ref}
      maxLength={64}
      placeholder="search for a language"
      onChangeText={debouncedSetSearchTerm}
      onFocus={onFocus}
    />
  );

  const searchResultsList = (
    <FlatList
      ItemSeparatorComponent={Divider}
      contentContainerStyle={styles.searchMenuList}
      data={languages ?? []}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => {
        return (
          <Tile name={item} onPress={() => addMediaItemAndCloseMenu(item)} />
        );
      }}
    />
  );

  if (useAbsoluteDropdown) {
    return (
      <View style={styles.container}>
        {searchBar}
        {!!isSearchResultsVisible && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            layout={LinearTransition.duration(300)}
            style={[
              styles.searchResults,
              styles.searchResultsAbsolute,
              maxHeight ? { maxHeight } : {},
            ]}
          >
            {searchResultsList}
          </Animated.View>
        )}
      </View>
    );
  }

  return (
    <>
      {searchBar}
      <Show when={isSearchResultsVisible}>
        <View style={[styles.searchResults, maxHeight ? { maxHeight } : {}]}>
          {searchResultsList}
        </View>
      </Show>
    </>
  );
};

export default SearchLanguages;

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
      <IconButton
        icon={<PlusIcon color={colors.common.white} size={12} />}
        size="sm"
      />
    </Pressable>
  );
};
