import { useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import { FlatList } from 'react-native-gesture-handler';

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
import { Portal } from '@gorhom/portal';

const SearchLanguages = ({ onAdd }: Props) => {
  const ref = useRef<SearchBarRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const {
    data: languages,
    isError,
    isLoading,
  } = useLanguageSearchQuery({ searchTerm });

  const debouncedSetSearchTerm = debounce('lng_search', setSearchTerm, 400);
  const hasSearchResults = !isLoading && !isError && languages.length > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;
  const addMediaItemAndCloseMenu = (item: string) => {
    ref.current?.clear();
    Keyboard.dismiss();
    onAdd(item);
  };

  return (
    <>
      <SearchBar
        ref={ref}
        maxLength={64}
        placeholder="search for a language"
        onChangeText={debouncedSetSearchTerm}
      />
      <Show when={isSearchResultsVisible}>
        <Portal hostName="searchLang">
          {/* <View style={{ ..StyleSheet.absoluteFillObject }}> */}
          <View style={[styles.searchResults, styles.absoluteStyles]}>
            <FlatList
              ItemSeparatorComponent={Divider}
              contentContainerStyle={styles.searchMenuList}
              data={languages ?? []}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                return (
                  <Tile
                    name={item}
                    onPress={() => addMediaItemAndCloseMenu(item)}
                  />
                );
              }}
            />
          </View>
        </Portal>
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
        icon={<PlusIcon color={colors._newColors.common.white} size={12} />}
        size="sm"
      />
    </Pressable>
  );
};
