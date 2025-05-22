import { Animated, Platform, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import styles from './styles';
import { calculateItemWitdh } from '../../../UGC/screens/UgcMemePreview/gridCalculator';
import { useCallback, useEffect, useRef } from 'react';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { MyPersonalityInsightCard } from '../../../MemePersonalityInsights/components';
import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';

const itemWidth = calculateItemWitdh(20, 6);
const gutter = 17;
const gap = gutter;
const PersonalityInsight = ({ insights, index }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;
  const firstTimeRef = useRef(true);

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (!viewableItems.length) return;

    const currentItem = viewableItems[0].item as MemeInsight;
    if (!currentItem) return;
  }, []);

  useEffect(() => {
    if (insights.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [insights]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (index > 0) {
      timeout = setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [index]);

  const renderTile = ({ item }: { item: MemeInsight }) => {
    return (
      <View style={[styles.item, { width: itemWidth }]}>
        <MyPersonalityInsightCard isForCompliment insight={item} />
      </View>
    );
  };
  return (
    <View style={{ gap: 12, flex: 1 }}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={insights}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gutter}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

export default PersonalityInsight;
