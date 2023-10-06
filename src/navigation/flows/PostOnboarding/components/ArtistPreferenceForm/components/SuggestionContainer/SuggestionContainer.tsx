import { useCallback, useEffect, useState } from 'react';
import { Keyboard, View } from 'react-native';

import { ShuffleIcon, StyledText, TopNavIconButton } from '@components';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import SuggestionItems from '../SuggestionItems';
import { Artist } from '@types';

import type { Props } from './types';
import Toast from 'react-native-toast-message';
const itemsPerPage = 4;

const SuggestionContainer = ({ onAdd, items }: Props) => {
  const { data: artists } = useFetchInitData({
    select: (data) => data.suggestedInterests.artists,
  });
  const [artistsCopy, setArtistsCopy] = useState<Array<Artist>>([]);
  const [listToRender, setListToRender] = useState<Array<Artist>>([]);
  const [displayIndex, setDisplayIndex] = useState(itemsPerPage);

  // set inital state so that the list never looks empty
  useEffect(() => {
    if (artists) {
      setListToRender(artists.slice(0, itemsPerPage));
      setDisplayIndex(itemsPerPage);
      setArtistsCopy(artists);
    }
  }, [artists]);

  /**
   * Shuffles the items in the watch list and updates the display index.
   *
   * @returns {void}
   */
  const shuffleItems = () => {
    Keyboard.dismiss();

    // Calculate the new index by adding 4 to the display index
    const newIndex = displayIndex + itemsPerPage;
    // If the new index is within the bounds of the watch list
    if (newIndex <= artistsCopy.length) {
      // Set the list to render by slicing the watch list from the previous index to the new index
      setListToRender(artistsCopy.slice(newIndex - itemsPerPage, newIndex));
      setDisplayIndex(newIndex);
    } else {
      // If the new index exceeds the length of the watch list, wrap around to the beginning
      // Set the list to render by slicing the watch list from the beginning to the next 4 items
      setListToRender(artistsCopy.slice(0, itemsPerPage));
      setDisplayIndex(itemsPerPage);
    }
  };

  const showWarningToast = useCallback(() => {
    Toast.show({
      text1: 'You have already added the maximum number of movies',
      type: 'warningToast',
    });
  }, []);

  const onClickArtist = (clickedItem) => {
    // Check if the maximum number of items has already been reached
    if (items.size >= itemsPerPage) {
      showWarningToast();
      return;
    }

    // Find the index of the clicked item in listToRender
    const indexToReplace = listToRender.findIndex(
      (item) => item.externalId === clickedItem.externalId
    );

    // Create an array of valid replacement candidates
    const validReplacements = artistsCopy.filter((item, index) => {
      const isInRange =
        index < indexToReplace - itemsPerPage ||
        index > indexToReplace + itemsPerPage;
      return isInRange && item.externalId !== clickedItem.externalId;
    });

    // Ensure there are valid replacements available (just a null check)
    if (validReplacements.length === 0) {
      Toast.show({
        text1: 'No valid replacements available',
        type: 'warningToast',
      });
      return;
    }

    // Randomly select a replacement item
    const randomReplacement =
      validReplacements[Math.floor(Math.random() * validReplacements.length)];

    // Update listToRender and artistsCopy with the new items
    const updatedListToRender = [...listToRender];
    const updatedWatchListCopy = [...artistsCopy];

    updatedListToRender[indexToReplace] = randomReplacement;
    const indexToReplaceInWatchListCopy = updatedWatchListCopy.findIndex(
      (item) => item.externalId === randomReplacement.externalId
    );
    updatedWatchListCopy[indexToReplaceInWatchListCopy] = clickedItem;

    setListToRender(updatedListToRender);
    setArtistsCopy(updatedWatchListCopy);

    // Call onAdd to handle the selected item
    onAdd(clickedItem);
  };

  return (
    <View style={styles.suggestionWrapper}>
      <View style={styles.suggestionTopBar}>
        <StyledText style={styles.suggestionHeader}>
          💡 Pick through suggestion
        </StyledText>
        <TopNavIconButton icon={<ShuffleIcon />} onPress={shuffleItems} />
      </View>
      <View style={styles.suggestionBody}>
        <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
          Select artists you like
        </StyledText>
        <SuggestionItems
          items={listToRender}
          maxItemsCount={itemsPerPage}
          onClick={onClickArtist}
        />
      </View>
    </View>
  );
};

export default SuggestionContainer;
