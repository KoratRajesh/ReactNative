import { Animated, Platform, StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import { Props } from './types';
import styles from './styles';
import { calculateItemWitdh } from '../../../UGC/screens/UgcMemePreview/gridCalculator';
import { Blurhash } from 'react-native-blurhash';
import { useCallback, useEffect, useRef } from 'react';
import { useUpdateComplimentData } from '../../hooks';
import { Compliment } from '@types';
import { MatchUgcMemes } from '@api/v3/matches/types';
import { FlatList } from 'react-native-gesture-handler';

const gutter = 17;
const gap = gutter;
const itemWidth = calculateItemWitdh(20, 6);
const MemesField = ({ memes, index }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;
  const firstTimeRef = useRef(true);
  const { updateComplimentData } = useUpdateComplimentData();

  const setComplimentData = useCallback(
    (meme: MatchUgcMemes) => {
      if (!meme) return;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: meme?.ugcMemeId ?? 0,
          url: meme?.url ?? '',
        },
        section: 'UGC_MEMES',
        version: 2,
        meta: {
          ugcMemes: {
            id: meme?.ugcMemeId ?? 0,
            url: meme?.url ?? '',
            thumbnailUrl: meme?.thumbnailUrl ?? '',
            contentType: meme?.mediaType ?? '',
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

      const currentItem = viewableItems[0].item as MatchUgcMemes;
      if (!currentItem) return;

      setComplimentData(currentItem);
    },

    [setComplimentData]
  );

  useEffect(() => {
    if (memes.length > 0 && firstTimeRef.current) {
      setComplimentData(memes[0]);
      firstTimeRef.current = false;
    }
  }, [memes, setComplimentData]);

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

  const renderTile = ({ item }: { item: MatchUgcMemes }) => {
    return (
      <View style={[styles.item, { width: itemWidth }]}>
        <Blurhash
          blurhash={item?.contentBlurhash ?? ''}
          style={StyleSheet.absoluteFillObject}
        />
        <FastImage
          resizeMode="contain"
          source={{ uri: item?.thumbnailUrl ?? '' }}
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
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={memes}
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

export default MemesField;
