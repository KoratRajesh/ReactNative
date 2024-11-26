import * as Haptics from 'expo-haptics';

import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Keyboard, View } from 'react-native';
import type { Props, SuggestionRef, WatchlistCopy } from './types';
import { Show, ShuffleIcon, StyledText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import SuggestionItems from '../SuggestionItems';
import Tip from '@components/oasis/Tooltip/Tip';
import Toast from 'react-native-toast-message';
import styles from './styles';
import { useFetchInitData } from '@hooks';

const itemsPerPage = 4;

const SuggestionContainer = forwardRef<SuggestionRef, Props>(
  ({ onAdd, items }, ref) => {
    const { data: watchList } = useFetchInitData({
      select: (data) => data.suggestedInterests.watchlist,
    });
    const [watchListCopy, setWatchListCopy] = useState<Array<WatchlistCopy>>(
      []
    );
    const [listToRender, setListToRender] = useState<Array<WatchlistCopy>>([]);
    const [displayIndex, setDisplayIndex] = useState(itemsPerPage);
    const [showTip, setShowTip] = useState(false);
    const firstClickRef = useRef(false);
    const [shuffleClickCount, setShuffleClickCount] = useState(0);

    const setInitialState = useCallback(async () => {
      const externalIds: (string | number)[] = [];
      items.forEach((value) => externalIds.push(value.externalId));

      // set inital state so that the list never looks empty
      if (watchList) {
        const modifiedWatchList = watchList.map((item) => ({
          ...item,
          isSelected: externalIds.includes(item.externalId),
        }));
        const shuffled = modifiedWatchList
          .map((value) => ({ value, sort: Math.random() }))
          .sort((a, b) => a.sort - b.sort)
          .map(({ value }) => value);
        setWatchListCopy(shuffled);
        setListToRender(shuffled.slice(0, itemsPerPage));
        setDisplayIndex(itemsPerPage);
      }
    }, [items, watchList]);
    // set inital state so that the list never looks empty
    useEffect(() => {
      setInitialState();
    }, [setInitialState]);

    /**
     * Shuffles the items in the watch list and updates the display index.
     *
     * @returns {void}
     */
    const shuffleItems = () => {
      setShuffleClickCount((prevCount) => prevCount + 1);
      Keyboard.dismiss();

      // Calculate the new index by adding 4 to the display index
      const newIndex = displayIndex + itemsPerPage;
      // If the new index is within the bounds of the watch list
      if (newIndex <= watchListCopy.length) {
        // Set the list to render by slicing the watch list from the previous index to the new index
        setListToRender(watchListCopy.slice(newIndex - itemsPerPage, newIndex));
        setDisplayIndex(newIndex);
      } else {
        // If the new index exceeds the length of the watch list, wrap around to the beginning
        // Set the list to render by slicing the watch list from the beginning to the next 4 items
        setListToRender(watchListCopy.slice(0, itemsPerPage));
        setDisplayIndex(itemsPerPage);
      }
    };

    const showWarningToast = useCallback(() => {
      Toast.show({
        text1: `You have already added ${itemsPerPage} movies`,
        type: 'warningToast',
      });
    }, []);

    const updateSelectedState = useCallback(
      (clickedItem: WatchlistCopy, updatedState: boolean) => {
        const updatedListToRender = listToRender.map((movie) => {
          if (movie.externalId === clickedItem.externalId) {
            return {
              ...movie,
              isSelected: updatedState,
            };
          } else {
            return movie;
          }
        });
        const updatedArtistsCopy = watchListCopy.map((movie) => {
          if (movie.externalId === clickedItem.externalId) {
            return {
              ...movie,
              isSelected: updatedState,
            };
          } else {
            return movie;
          }
        });
        setWatchListCopy(updatedArtistsCopy);
        setListToRender(updatedListToRender);
      },
      [listToRender, watchListCopy]
    );

    const onClick = (clickedItem: WatchlistCopy) => {
      if (!firstClickRef.current) {
        firstClickRef.current = true;
        setShowTip(true);
        setTimeout(() => {
          setShowTip(false);
        }, 3000);
      }
      const musicKeysMap = Array.from(items.keys());
      if (musicKeysMap.includes(clickedItem.externalId)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }
      if (items.size >= itemsPerPage) {
        showWarningToast();
        return;
      }
      updateSelectedState(clickedItem, true);
      onAdd({ ...clickedItem, selectedFrom: 'suggestion' });
    };
    useImperativeHandle(ref, () => ({
      onRemoveItem: (item: WatchlistCopy) => {
        updateSelectedState(item, false);
      },
      shuffleCount: shuffleClickCount,
    }));

    return (
      <View style={styles.suggestionWrapper}>
        <View style={styles.suggestionTopBar}>
          <StyledText style={styles.suggestionHeader}>
            💡 Popular on Schmooze
          </StyledText>
          <TopNavIconButton icon={<ShuffleIcon />} onPress={shuffleItems} />
          <Show when={showTip}>
            <MoreOptionsTip />
          </Show>
        </View>
        <View style={styles.suggestionBody}>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Select your favourite movies & shows
          </StyledText>
          <SuggestionItems
            items={listToRender}
            maxItemsCount={itemsPerPage}
            onClick={onClick}
          />
        </View>
      </View>
    );
  }
);

export default SuggestionContainer;

const MoreOptionsTip = () => {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(200)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={{ color: colors.common.white }}>
          See more options
        </StyledText>
      </View>

      <View style={styles.tipWrapper}>
        <Tip
          color={colors.common.black}
          size={dimensions[2.5]}
          tipPosition="down"
        />
      </View>
    </Animated.View>
  );
};
