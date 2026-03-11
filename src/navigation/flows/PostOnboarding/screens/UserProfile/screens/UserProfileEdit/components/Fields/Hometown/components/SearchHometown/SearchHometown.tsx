import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from '@d11/react-native-fast-image';

import {
  IconButton,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';
import { debounce } from '@utils';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import { useHometownSearchQuery } from '@hooks';

const SearchHometown = ({
  onAdd,
  hometown,
  showFallbackUI = true,
  onFocus,
}: Props) => {
  const ref = useRef<SearchBarRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const {
    data: homeTowns = [],
    isError,
    isLoading,
  } = useHometownSearchQuery({ searchTerm });

  const debouncedSetSearchTerm = useMemo(
    () => debounce('hometown_search', setSearchTerm, 200),
    []
  );
  const hasSearchResults =
    !isLoading && !isError && (homeTowns?.length ?? 0) > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;
  const addMediaItemAndCloseMenu = (item: string) => {
    ref.current?.clear();
    Keyboard.dismiss();
    onAdd(item);
  };
  useEffect(() => {
    const timeout = setTimeout(() => {
      ref.current?.focus();
    }, 500);
    return () => clearTimeout(timeout);
  }, []);
  const renderItem = ({ item }) => {
    return <Tile name={item} onPress={() => addMediaItemAndCloseMenu(item)} />;
  };

  return (
    <View>
      <SearchBar
        ref={ref}
        defaultValue={hometown}
        placeholder="Find your hometown"
        onFocus={onFocus}
        onChangeText={(text) => {
          debouncedSetSearchTerm(text);
          if (text === '') {
            onAdd('');
          }
        }}
      />
      <Show
        when={isSearchResultsVisible}
        fallback={
          showFallbackUI ? (
            <View>
              <FastImage
                source={require('@images/user-profile-edit-screen/homeIllustration.webp')}
                style={styles.homeIllustration}
              />
            </View>
          ) : null
        }
      >
        <View style={styles.searchResults}>
          <FlatList
            ItemSeparatorComponent={Divider}
            contentContainerStyle={styles.searchMenuList}
            data={homeTowns ?? []}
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
      <IconButton
        icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
        size="sm"
      />
    </Pressable>
  );
};
