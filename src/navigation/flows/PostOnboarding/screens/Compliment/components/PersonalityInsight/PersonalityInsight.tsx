import { Animated, Platform, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import { Props } from './types';
import styles from './styles';
import { calculateItemWitdh } from '../../../UGC/screens/UgcMemePreview/gridCalculator';
import { useCallback, useEffect, useRef } from 'react';
import { useUpdateComplimentData } from '../../hooks';
import { Compliment } from '@types';
import { MemeInsight } from '@api/v2/meme-insights/types';
const itemWidth = calculateItemWitdh(20, 6);
const PersonalityInsight = ({ insights }: Props) => {
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;
  const firstTimeRef = useRef(true);
  const { updateComplimentData } = useUpdateComplimentData();

  const setComplimentData = useCallback(
    (insight: MemeInsight) => {
      if (!insight) return;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: insight.id,
          url: '',
        },
        section: 'PERSONALITY_INSIGHT',
        version: 2,
        meta: {
          personalityInsight: {
            id: 1,
            url: '',
          },
        },
      };
      updateComplimentData(compliment);
    },
    [updateComplimentData]
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length > 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      if (!viewableItems.length) return;

      const currentItem = viewableItems[0].item as MemeInsight;
      if (!currentItem) return;

      setComplimentData(currentItem);
    },

    [setComplimentData]
  );

  useEffect(() => {
    if (insights.length > 0 && firstTimeRef.current) {
      setComplimentData(insights[0]);
      firstTimeRef.current = false;
    }
  }, [insights, setComplimentData]);

  // const renderTile = ({ item }: { item: MatchUgcMemes }) => {
  const renderTile = () => {
    return (
      <View style={[styles.item, { width: itemWidth }]}>
        {/* <Blurhash
          blurhash={item?.contentBlurhash ?? ''}
          style={StyleSheet.absoluteFillObject}
        /> */}
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/temp.png')}
          // source={{ uri: item?.thumbnailUrl ?? '' }}
          style={{
            width: itemWidth,
            aspectRatio: 1,
            borderRadius: 12,
          }}
        />
      </View>
    );
  };
  return (
    <View style={{ gap: 12, flex: 1 }}>
      <Animated.FlatList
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
        snapToInterval={itemWidth + 17}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

export default PersonalityInsight;
