import {
  IconButton,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { FlatList, Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { useHometownSearchQuery, useUserDetailsQuery } from '@hooks';
import { useEffect, useRef, useState } from 'react';
import { debounce } from '@utils';

const ChangeLocationModal = ({ onClose }: Props) => {
  const title = 'Hyderabad, AP';
  const ref = useRef<SearchBarRef>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const {
    data: homeTowns,
    isError,
    isLoading,
  } = useHometownSearchQuery({ searchTerm });

  const debouncedSetSearchTerm = debounce('lng_search', setSearchTerm, 200);
  const hasSearchResults = !isLoading && !isError && homeTowns.length > 0;
  const isSearchTermNotEmpty = searchTerm.length > 0;
  const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;

  const onSaveHomeTown = (label: string) => {
    console.log(label);
    onClose();
    // mutateAsync({ hometown: label });
    // if (label == '') {
    //   menuSheetRef.current?.dismiss();
    // }
  };

  const addMediaItemAndCloseMenu = (item: string) => {
    ref.current?.clear();
    Keyboard.dismiss();
    onSaveHomeTown(item);
  };
  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);
  const onPress = (location: string) => {
    console.log('====>>> onPress', location);
    addMediaItemAndCloseMenu(location);
  };

  const renderItem = ({ item }) => {
    return (
      <Pressable style={styles.tile} onPress={() => onPress(item)}>
        <View style={styles.tileLabelWrapper}>
          <StyledText style={styles.tileLabel} variant="b1-m">
            {item}
          </StyledText>
        </View>
        <IconButton
          icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
          size="sm"
          onPress={() => {
            onPress(item);
          }}
        />
      </Pressable>
    );
  };
  const { data: hometown = '' } = useUserDetailsQuery({
    select: (data) => data.hometown,
  });

  return (
    <View>
      <SearchBar
        ref={ref}
        defaultValue={hometown}
        placeholder={title}
        onChangeText={debouncedSetSearchTerm}
      />
      <Show
        when={isSearchResultsVisible}
        fallback={
          <View style={styles.emptyState}>
            <View style={styles.matchLocationWrap}>
              <FastImage
                resizeMode="contain"
                source={require('@images/common/match-location.webp')}
                style={styles.matchLocation}
              />
            </View>
          </View>
        }
      >
        <View style={styles.searchResults}>
          <FlatList
            ItemSeparatorComponent={() => <View style={styles.divider} />}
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

export default ChangeLocationModal;
