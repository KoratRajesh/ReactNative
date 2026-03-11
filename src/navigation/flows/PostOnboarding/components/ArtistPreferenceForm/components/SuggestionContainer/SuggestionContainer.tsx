import * as Haptics from 'expo-haptics';

import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { ArtistsCopy, Props, SuggestionRef } from './types';
import { Keyboard, Pressable, View } from 'react-native';
import { Show, ShuffleIcon, StyledText } from '@components';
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
import { AnalyticsManager, EventEnum } from '@managers';

const itemsPerPage = 4;

const SuggestionContainer = forwardRef<SuggestionRef, Props>(
  ({ onAdd, items, flow }, ref) => {
    const { data: artists } = useFetchInitData({
      select: (data) => data.suggestedInterests.artists,
    });
    const [artistsCopy, setArtistsCopy] = useState<Array<ArtistsCopy>>([]);
    const [listToRender, setListToRender] = useState<Array<ArtistsCopy>>([]);
    const [shuffleClickCount, setShuffleClickCount] = useState(0);
    const [showTip, setShowTip] = useState(false);
    const firstClickRef = useRef(false);
    const sendSuggestionEventRef = useRef(false);
    const sendShuffleEventRef = useRef(false);
    const [displayIndex, setDisplayIndex] = useState(itemsPerPage);
    const initialItemsRef = useRef(items);

    const setInitialState = useCallback(() => {
      const externalIds: (string | number)[] = [];
      initialItemsRef.current.forEach((value) =>
        externalIds.push(value.externalId)
      );
      // set inital state so that the list never looks empty
      if (artists) {
        const modifiedArtists = artists.map((item) => ({
          ...item,
          isSelected: externalIds.includes(item.externalId),
        }));
        const shuffled = modifiedArtists
          .map((value) => ({ value, sort: Math.random() }))
          .sort((a, b) => a.sort - b.sort)
          .map(({ value }) => value);
        setArtistsCopy(shuffled);
        setListToRender(shuffled.slice(0, itemsPerPage));
        setDisplayIndex(itemsPerPage);
      }
    }, [artists]);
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
      if (flow === 'onboarding') {
        if (!sendShuffleEventRef.current) {
          sendShuffleEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingPlaylist,
            eventName: 'Shuffle button',
          });
        }
      } else if (flow === 'edit-profile') {
        if (!sendShuffleEventRef.current) {
          sendShuffleEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfilePlaylist,
            eventName: 'Shuffle button',
          });
        }
      }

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
        text1: `You have already added ${itemsPerPage} artists`,
        type: 'warningToast',
      });
    }, []);

    const updateSelectedState = useCallback(
      (clickedItem: ArtistsCopy, updatedState: boolean) => {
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
        const updatedArtistsCopy = artistsCopy.map((movie) => {
          if (movie.externalId === clickedItem.externalId) {
            return {
              ...movie,
              isSelected: updatedState,
            };
          } else {
            return movie;
          }
        });
        setArtistsCopy(updatedArtistsCopy);
        setListToRender(updatedListToRender);
      },
      [artistsCopy, listToRender]
    );

    const onClick = (clickedItem: ArtistsCopy) => {
      if (flow === 'onboarding') {
        if (!sendSuggestionEventRef.current) {
          sendSuggestionEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingPlaylist,
            eventName: 'Added from suggestions',
          });
        }
      } else if (flow === 'edit-profile') {
        if (!sendSuggestionEventRef.current) {
          sendSuggestionEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfilePlaylist,
            eventName: 'Added from suggestions',
          });
        }
      }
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
      onRemoveItem: (item: ArtistsCopy) => {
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
          <Pressable style={{ top: 2 }} onPress={shuffleItems}>
            <ShuffleIcon size={dimensions[6]} />
          </Pressable>
          <Show when={showTip}>
            <MoreOptionsTip />
          </Show>
        </View>
        <View style={styles.suggestionBody}>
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
