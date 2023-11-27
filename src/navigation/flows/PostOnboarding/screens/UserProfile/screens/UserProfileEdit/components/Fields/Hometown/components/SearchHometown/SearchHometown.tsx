import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';

import { SearchBar, SearchBarRef, Show, StyledText } from '@components';
import { debounce } from '@utils';
import { dimensions } from '@foundation';

import { Props } from './types';

const frequentLanguages = [
  'English',
  'Hindi',
  'Tamil',
  'Malayalam',
  'Kannada',
  'Gujarati',
  'Marathi',
  'Punjabi',
  'Bengali',
  'Telugu',
  'Urdu',
  'Assamese',
];
const SearchHometown = ({ onAdd }: Props) => {
  const ref = useRef<SearchBarRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const filteredData = frequentLanguages.filter((item) =>
    item.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const searchData = {
    isLoading: false,
    isError: false,
    data: filteredData,
  };
  const debouncedSetSearchTerm = debounce('lng_search', setSearchTerm, 400);
  const hasSearchResults =
    !searchData.isLoading && !searchData.isError && searchData.data.length > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;
  const addMediaItemAndCloseMenu = (item: string) => {
    ref.current?.clear();
    Keyboard.dismiss();
    onAdd(item);
  };
  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);
  const renderItem = ({ item }) => {
    return <Tile name={item} onPress={() => addMediaItemAndCloseMenu(item)} />;
  };

  return (
    <View>
      <SearchBar
        ref={ref}
        placeholder="Find your hometown"
        onChangeText={debouncedSetSearchTerm}
      />
      <Show
        when={isSearchResultsVisible}
        fallback={
          <View>
            <FastImage
              source={require('@images/user-profile-edit-screen/homeIllustration.webp')}
              style={styles.homeIllustration}
            />
          </View>
        }
      >
        <View style={styles.searchResults}>
          <FlatList
            ItemSeparatorComponent={Divider}
            contentContainerStyle={styles.searchMenuList}
            data={searchData.data}
            keyboardShouldPersistTaps="handled"
            renderItem={renderItem}
          />
        </View>
      </Show>
    </View>
  );
};

export default SearchHometown;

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
