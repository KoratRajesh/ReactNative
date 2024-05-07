import { Dimensions, Platform, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import Compliment from '../Compliment';

import { StyledText } from '@components';

import { IPrompt, Props } from './types';
import styles from './styles';
import { Animated } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList } from 'react-native-gesture-handler';
import { DesignSystem } from '@utils';
import * as Haptics from 'expo-haptics';

const screenWidth = Dimensions.get('screen').width;
const designSystem = new DesignSystem();
const itemWidth = designSystem.calculateWidthByColumns(20, 6, screenWidth);
const gutter = designSystem.gutter;

const Prompt = ({ bioPromptResponses, reactToMatch }: Props) => {
  const [visibleItems, setVisibleItems] = useState<IPrompt[]>([]);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const flatlistRef = useRef<FlatList>(null);
  const onPressSend = (message: string) => {
    const { response, prompt } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id: 0,
        meta: {
          bio: response,
          prompt,
        },
      },
      message,
      section: 'PROMPTS',
      meta: {
        prompts: {
          bio: response,
          prompt,
        },
      },
    });
  };
  const renderItem = ({ item }) => {
    return (
      <View style={styles.promptWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/quoteGreen.webp')}
          style={styles.quoteImage}
        />
        <StyledText style={styles.answer} variant="b2-m">
          {item.prompt}
        </StyledText>
        <StyledText numberOfLines={5} variant="h4">
          {item.response}
        </StyledText>
      </View>
    );
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setVisibleItems(viewableItems.map(({ item }) => item)); // ideally only the data that is required should be stored in the state and not the whole object
  }, []);

  useEffect(() => {
    setVisibleItems(bioPromptResponses.map((item) => item));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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
      <View
        style={{
          justifyContent: 'flex-end',
          flex: 1,
        }}
      >
        <View style={styles.compliment}>
          <Compliment section="prompts" onPressSend={onPressSend} />
        </View>
      </View>
    </View>
  );
};

export default Prompt;
