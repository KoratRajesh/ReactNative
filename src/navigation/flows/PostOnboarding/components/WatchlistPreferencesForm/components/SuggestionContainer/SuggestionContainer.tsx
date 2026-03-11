import * as Haptics from 'expo-haptics';

import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Keyboard, Pressable, View } from 'react-native';
import type { Props, SuggestionRef, WatchlistCopy } from './types';
import { Show, ShuffleIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import SuggestionItems from '../SuggestionItems';
import Tip from '@components/oasis/Tooltip/Tip';
import Toast from 'react-native-toast-message';
import styles from './styles';
import { useFetchBingelist } from '@hooks';
import { InitWatchlist } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { debounce } from '@utils';

const MAX_ITEMS = 4;

const SuggestionContainer = forwardRef<SuggestionRef, Props>(
  ({ onAdd, items, flow }, ref) => {
    const { data: watchList } = useFetchBingelist();
    const [selectedItems, setSelectedItems] = useState<Set<number | string>>(
      new Set()
    );
    const [showTip, setShowTip] = useState(false);
    const firstClickRef = useRef(false);
    const sendSuggestionEventRef = useRef(false);
    const sendShuffleEventRef = useRef(false);
    const [shuffleClickCount, setShuffleClickCount] = useState(0);

    const debouncedShuffleClickCount = debounce(
      'setShuffleClickCount',
      setShuffleClickCount,
      500
    );

    const itemsToRender = useMemo(() => {
      if (!watchList) return [];
      const box1 = watchList[0];
      const box1Index = shuffleClickCount % box1.length;
      const box2 = watchList[1];
      const box2Index = shuffleClickCount % box2.length;
      const box3 = watchList[2];
      const box3Index = shuffleClickCount % box3.length;
      const box4 = watchList[3];
      const box4Index = shuffleClickCount % box4.length;

      return [
        box1[box1Index],
        box2[box2Index],
        box3[box3Index],
        box4[box4Index],
      ];
    }, [shuffleClickCount, watchList]);

    const setInitialState = useCallback(async () => {
      const selectedItems = new Set<number | string>();
      items.forEach((item) => selectedItems.add(item.externalId));
      setSelectedItems(selectedItems);
    }, [items]);
    // set inital state so that the list never looks empty

    const shuffleItems = useCallback(() => {
      if (flow === 'onboarding') {
        if (!sendShuffleEventRef.current) {
          sendShuffleEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingBingelist,
            eventName: 'Shuffle button',
          });
        }
      } else if (flow === 'edit-profile') {
        if (!sendShuffleEventRef.current) {
          sendShuffleEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfileBingelist,
            eventName: 'Shuffle button',
          });
        }
      } else {
        AnalyticsManager.logEvent({
          eventName: 'shuffle_watchlist',
          eventType: EventEnum.Bingelist,
          properties: { flow },
        });
      }
      if (!firstClickRef.current) {
        firstClickRef.current = true;
      }
      debouncedShuffleClickCount((prevCount) => prevCount + 1);
      Keyboard.dismiss();
    }, [debouncedShuffleClickCount, flow]);

    const showWarningToast = useCallback(() => {
      Toast.show({
        text1: `You have already added four movies`,
        type: 'warningToast',
      });
    }, []);

    const updateSelectedState = useCallback(
      (clickedItem: InitWatchlist, updatedState: boolean) => {
        if (updatedState) {
          selectedItems.add(clickedItem.externalId);
        } else {
          selectedItems.delete(clickedItem.externalId);
        }
      },
      [selectedItems]
    );

    const onClick = useCallback(
      (clickedItem: InitWatchlist) => {
        if (flow === 'onboarding') {
          if (!sendSuggestionEventRef.current) {
            sendSuggestionEventRef.current = true;
            AnalyticsManager.logEvent({
              eventType: EventEnum.OnboardingBingelist,
              eventName: 'Added from suggestions',
            });
          }
        } else if (flow === 'edit-profile') {
          if (!sendSuggestionEventRef.current) {
            sendSuggestionEventRef.current = true;
            AnalyticsManager.logEvent({
              eventType: EventEnum.EditProfileBingelist,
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
        if (items.size >= MAX_ITEMS) {
          showWarningToast();
          return;
        }
        updateSelectedState(clickedItem, true);
        onAdd({ ...clickedItem, selectedFrom: 'suggestion' });
      },
      [flow, items, onAdd, showWarningToast, updateSelectedState]
    );

    useImperativeHandle(ref, () => ({
      onRemoveItem: (item: WatchlistCopy) => {
        updateSelectedState(item, false);
      },
    }));

    useEffect(() => {
      setInitialState();
    }, [setInitialState]);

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
            items={itemsToRender}
            selectedItems={selectedItems}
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
