import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { Portal } from '@gorhom/portal';
import { FlashList } from '@shopify/flash-list';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import {
  InnerShadowView,
  OuterShadowView,
  PlusIcon,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
  TickIcon,
} from '@components';

import { useMediaSearchQuery } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props, TileProps } from './types';

const TILE_BUTTON_SHADOW = {
  x: 0,
  y: dimensions[1],
};

const BottomSheetSearchBar = ({ selectedItems, onAdd }: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchTermNotEmpty = searchTerm.length > 0;

  const searchBarRef = useRef<SearchBarRef>(null);

  const {
    data: mediaList,
    isLoading,
    isError,
  } = useMediaSearchQuery({ searchTerm, keepPreviousData: true });
  const hasSearchResults = !isLoading && !isError && mediaList.length > 0;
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
    <>
      <SearchBar
        ref={searchBarRef}
        placeholder="Search & add shows"
        onBlur={blurHandler}
        onChangeText={setSearchTerm}
        onFocus={focusHandler}
      />
      <Show when={isSearchResultsVisible}>
        <Portal hostName="mediaSearchMenu">
          <View style={styles.searchMenuWrapper}>
            <OuterShadowView
              boxStyle={styles.searchMenu}
              wrapperStyle={styles.searchMenuContainer}
            >
              <FlashList
                ItemSeparatorComponent={Divider}
                contentContainerStyle={styles.searchMenuList}
                data={mediaList}
                estimatedItemSize={dimensions[16]}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                  const addMediaItemAndCloseMenu = () => {
                    onAdd(item);
                    searchBarRef.current?.blur();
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
                }}
              />
            </OuterShadowView>
          </View>
        </Portal>
      </Show>
    </>
  );
};

const Divider = () => {
  return <View style={styles.divider} />;
};

const Tile = ({ isSelected, name, posterUrl, onPress }: TileProps) => {
  const renderedButtonIcon = (
    <Show
      fallback={<PlusIcon color={colors.black} size={dimensions[3]} />}
      when={isSelected}
    >
      <TickIcon color={colors.black} size={dimensions[3]} />
    </Show>
  );

  return (
    <Pressable style={styles.tile} onPress={onPress}>
      <Image
        contentFit="cover"
        recyclingKey={posterUrl}
        source={posterUrl}
        style={styles.tilePoster}
      />

      <View style={styles.tileLabelWrapper}>
        <StyledText style={styles.tileLabel} variant="b1-m">
          {name}
        </StyledText>
      </View>
      <InnerShadowView
        shadowOffset={TILE_BUTTON_SHADOW}
        style={styles.selectedButton}
      >
        {renderedButtonIcon}
      </InnerShadowView>
    </Pressable>
  );
};

export default BottomSheetSearchBar;
