import { Dimensions, Platform, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import { IPrompt, Props } from './types';
import styles from './styles';
import { Animated } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';
import { FlatList } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Compliment } from '@types';
import { useUpdateComplimentData } from '../../hooks';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;

const Prompt = ({ bioPromptResponses, index }: Props) => {
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;
  const { updateComplimentData } = useUpdateComplimentData();
  const firstTimeRef = useRef(true);

  const flatlistRef = useRef<FlatList>(null);
  const renderItem = ({ item }) => {
    return (
      <View style={styles.promptWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/quoteGreen.webp')}
          style={styles.quoteImage}
        />
        <View style={styles.info}>
          <StyledText style={styles.prompt} variant="b2-mi">
            {item.prompt}
          </StyledText>
          <StyledText numberOfLines={8} style={styles.answer} variant="h4">
            {item.response}
          </StyledText>
        </View>
      </View>
    );
  };

  const setComplimentData = useCallback(
    (currentItem: IPrompt, itemIndex: number) => {
      if (!currentItem) return;
      const { prompt, response } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: itemIndex,
          meta: {
            bio: response,
            prompt,
          },
        },
        section: 'PROMPTS',
        meta: {
          prompts: {
            bio: response,
            prompt,
          },
        },
      };
      updateComplimentData(compliment);
    },
    [updateComplimentData]
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length === 1) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      if (!viewableItems.length) return;
      const currentItem = viewableItems[0].item as IPrompt;
      const currentIndex = viewableItems[0].index;
      if (!currentItem) return;

      setComplimentData(currentItem, currentIndex);
    },
    [setComplimentData]
  );

  useEffect(() => {
    if (bioPromptResponses.length > 0 && firstTimeRef.current) {
      setComplimentData(bioPromptResponses[index], index);
      firstTimeRef.current = false;
    }
  }, [bioPromptResponses, index, setComplimentData]);

  useEffect(() => {
    let timeout: number;
    if (index > 0) {
      timeout = setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: itemWidth * index,
        });
      }, 1000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [index]);

  return (
    <View style={styles.wrapper}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollWrapper}
        data={bioPromptResponses}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderItem}
        scrollEnabled={bioPromptResponses.length > 1}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gutter}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

export default Prompt;
