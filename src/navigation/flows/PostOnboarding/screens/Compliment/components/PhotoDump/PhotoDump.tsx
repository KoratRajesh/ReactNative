import { Animated, Dimensions, Platform, View } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';

import { Props } from './types';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { OtherUserMedia } from '@api/v3/matches/types';
import { useUpdateComplimentData } from '../../hooks';
import { Compliment } from '@types';
import { StyledText } from '@components';

const { width } = Dimensions.get('window');
const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const PhotoDump = ({ photos, index }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const { updateComplimentData } = useUpdateComplimentData();
  const firstTimeRef = useRef(true);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const setComplimentData = useCallback(
    (currentItem: OtherUserMedia) => {
      if (!currentItem) return;
      const { photoUrl, userMediaId, thumbnailUrl } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: userMediaId ?? 0,
          url: photoUrl ?? '',
        },
        section: 'PHOTO_DUMP',
        version: 2,
        meta: {
          photoDump: {
            id: userMediaId ?? 0,
            url: photoUrl ?? '',
            thumbnailUrl: thumbnailUrl ?? '',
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

      const currentItem = viewableItems[0].item as OtherUserMedia;
      if (!currentItem) return;

      setComplimentData(currentItem);
    },
    [setComplimentData]
  );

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

  useEffect(() => {
    if (photos.length > 0 && firstTimeRef.current) {
      setComplimentData(photos[index]);
      firstTimeRef.current = false;
    }
  }, [photos, index, setComplimentData]);

  const caption2 =
    'Soft light, cool breeze, and a calm sky made this moment feel slow, peaceful, and perfectly in sync with everything';
  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage source={{ uri: item.photoUrl }} style={styles.imageWrap} />
      {caption2 ? (
        <View style={styles.captionWrap}>
          <StyledText style={styles.caption} variant="b2-m">
            {caption2}
          </StyledText>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={{ gap: 12, flex: 1 }}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={photos}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

export default PhotoDump;
