import { useCallback, useContext, useEffect, useRef } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import {
  IconButton,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';

import { useArtistSearchQuery } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props, TileProps } from './types';
import {
  SearchTermSetterContext,
  SearchTermValueContext,
} from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import ItemRow from '../ItemRow';
import { UnregisteredArtist } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const BottomSheetSearchBar = ({
  selectedItems,
  onAdd,
  maxItemsCount,
  onRemove,
  flow,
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

  const onTapCard = () => {
    if (flow === 'onboarding') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPlaylist,
        eventName: 'placeholder click',
      });
    }
    searchBarRef.current?.focus();
  };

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
        onPress={onTapCard}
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

const Tile = ({ name, posterUrl, onPress }: TileProps) => {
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
      <IconButton
        icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
        size="sm"
      />
    </Pressable>
  );
};

export default BottomSheetSearchBar;
