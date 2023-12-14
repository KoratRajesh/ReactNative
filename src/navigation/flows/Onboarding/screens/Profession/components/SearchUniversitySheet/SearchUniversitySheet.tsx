import { SearchBar, SearchBarRef, Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { Props } from './types';
const d = [
  'University of California, Berkeley',
  'University of California, Los Angeles',
  'University of California, San Diego',
  'University of California, Santa Barbara',
  'University of California, Davis',
  'University of California, Irvine',
  'University of California, Santa Cruz',
  'University of California, Riverside',
  'University of California, Merced',
  'University of California, San Francisco',
  'University of California, Hastings',
  'Indian Institute of Technology, Bombay',
  'Indian Institute of Technology, Delhi',
  'Indian Institute of Technology, Madras',
  'Indian Institute of Technology, Kanpur',
  'Indian Institute of Technology, Kharagpur',
  'Indian Institute of Technology, Roorkee',
  'Indian Institute of Technology, Guwahati',
  'Indian Institute of Technology, Hyderabad',
  'Indian Institute of Technology, Indore',
  'Indian Institute of Technology, Varanasi',
  'Birla Institute of Technology and Science, Pilani',
  'Indian Institute of Technology, Patna',
  'Indian Institute of Technology, Ropar',
  'Indian Institute of Technology, Jodhpur',
  'Nirma University',
  'Yale University',
  'Harvard University',
  'Princeton University',
  'Columbia University',
  'University of Pennsylvania',
  'Massachusetts Institute of Technology',
  'Stanford University',
  'Duke University',
  'University of Chicago',
  'Cornell University',
  'Johns Hopkins University',
  'California Institute of Technology',
  'Northwestern University',
];
const SearchUniversity = ({ onAdd, initialValue }: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const searchBarRef = useRef<SearchBarRef>(null);

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const filteredList = useMemo(() => {
    return d.filter((item) => {
      return item.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [searchTerm]);

  useEffect(() => {
    setTimeout(() => {
      searchBarRef.current?.focus();
    }, 200);
    if (initialValue) {
      setSearchTerm(initialValue);
    }
  }, [initialValue]);

  const isSearchResultsVisible =
    isSearchTermNotEmpty && filteredList.length > 0;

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
            data={filteredList}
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

export default SearchUniversity;
