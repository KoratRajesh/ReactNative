import { SearchBar, SearchBarRef, Show, StyledText } from '@components';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { Props } from './types';
import { useUniversitySearchQuery } from '@hooks';

const SearchUniversity = ({ onAdd, initialValue }: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const searchBarRef = useRef<SearchBarRef>(null);

  const {
    data: universityList,
    isLoading,
    isError,
  } = useUniversitySearchQuery({ searchTerm });
  const hasSearchResults = !isLoading && !isError && universityList.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  useEffect(() => {
    setTimeout(() => {
      searchBarRef.current?.focus();
    }, 200);
    if (initialValue) {
      setSearchTerm(initialValue);
    }
  }, [initialValue]);

  return (
    <View style={styles.wrapper}>
      <StyledText
        style={{ textAlign: 'center', marginTop: 16, marginBottom: 20 }}
        variant="h3"
      >
        Add your college
      </StyledText>
      <SearchBar
        ref={searchBarRef}
        placeholder={'Search & add your college'}
        value={searchTerm}
        onBlur={blurHandler}
        onChangeText={setSearchTerm}
        onFocus={focusHandler}
      />
      <Show
        when={isSearchResultsVisible}
        fallback={
          <View
            style={{ justifyContent: 'center', alignItems: 'center', top: 50 }}
          >
            <FastImage
              source={require('@images/Onboarding/university-empty-state.webp')}
              style={{ height: 120, width: 128 }}
            />
          </View>
        }
      >
        <View style={styles.searchResults}>
          <FlatList
            ItemSeparatorComponent={Divider}
            contentContainerStyle={styles.searchMenuList}
            data={universityList}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              return <Tile name={item} onPress={() => onAdd(item)} />;
            }}
          />
        </View>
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
    </Pressable>
  );
};

export default SearchUniversity;
