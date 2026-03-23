import { Dimensions, LayoutChangeEvent, Platform, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import { IPrompt, Props } from './types';
import styles from './styles';
import { Animated } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Compliment } from '@types';
import { useUpdateComplimentData } from '../../hooks';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;

const DOT_HEIGHT = 11;
const DOT_MARGIN_TOP = 12;
const DOT_STRIDE = DOT_HEIGHT + DOT_MARGIN_TOP;
const MIN_DOTS = 3;

// Separate sub-component so each card can independently track its dot count
const PromptCard = ({ item, type }: { item: IPrompt; type?: string }) => {
  const [dotCount, setDotCount] = useState(MIN_DOTS);
  const onTextContentLayout = useCallback((e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    const computed = Math.ceil(height / DOT_STRIDE);
    setDotCount(Math.max(MIN_DOTS, computed));
  }, []);
  return (
    <View
      style={[
        styles.promptWrapper,
        type === 'BIO' ? styles.bioPromptWrapper : {},
      ]}
    >
      {type !== 'BIO' && (
        <FastImage
          resizeMode="contain"
          source={require('@images/common/quoteGreen.webp')}
          style={styles.quoteImage}
        />
      )}
      <View
        style={[
          styles.info,
          { flexDirection: 'row', alignItems: 'flex-start' },
        ]}
      >
        {/* Dynamic dot column — same logic as BioWidget */}
        {type === 'BIO' && (
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'center',
              marginRight: 8,
            }}
          >
            {[...Array(dotCount)].map((_, i) => (
              <LinearGradient
                key={i.toString()}
                colors={['#DEE2E5', '#DEE2E5']}
                end={{ x: 0, y: 0 }}
                start={{ x: 1, y: 0 }}
                style={{
                  width: 11.06,
                  height: DOT_HEIGHT,
                  borderRadius: 2.21,
                  marginTop: i === 0 ? 0 : DOT_MARGIN_TOP,
                }}
              />
            ))}
          </View>
        )}
        {/* Text content — measured for dot count */}
        <View style={{ flex: 1, gap: 8 }} onLayout={onTextContentLayout}>
          <StyledText style={styles.prompt} variant="b2-mi">
            {item.prompt}
          </StyledText>
          <StyledText numberOfLines={8} style={styles.answer} variant="h4">
            {item.response}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

const Prompt = ({ bioPromptResponses, index, type }: Props) => {
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;
  const { updateComplimentData } = useUpdateComplimentData();
  const firstTimeRef = useRef(true);
  const prevTypeRef = useRef(type);

  // Reset the first-time guard whenever the tab type changes (BIO ↔ PROMPTS).
  // Both sections render the same <Prompt> component, so React reuses the
  // instance and firstTimeRef.current would stay false—preventing
  // setComplimentData from running and leaving complimentData stale.
  if (prevTypeRef.current !== type) {
    prevTypeRef.current = type;
    firstTimeRef.current = true;
  }

  const flatlistRef = useRef<FlatList>(null);
  const renderItem = ({ item }: { item: IPrompt }) => {
    return <PromptCard item={item} type={type} />;
  };

  const setComplimentData = useCallback(
    (currentItem: IPrompt, itemIndex: number) => {
      if (!currentItem) return;
      const { prompt, response } = currentItem;
      // Use the original raw-array index so the AI API receives the correct
      // position in bio_prompt_responses, not just the scroll/display index.
      const assetId = currentItem.originalIndex ?? itemIndex;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: assetId,
          meta: {
            bio: response,
            prompt,
          },
        },
        section: type === 'BIO' ? 'BIO' : 'PROMPTS',
        meta: {
          prompts: {
            bio: response,
            prompt,
          },
        },
      };
      updateComplimentData(compliment);
    },
    [type, updateComplimentData]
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
    let timeout: ReturnType<typeof setTimeout>;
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
        keyExtractor={(_, i) => i.toString()}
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
