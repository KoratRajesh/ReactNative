import { useCallback, useEffect, useRef } from 'react';
import { Animated, Dimensions, Platform, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

import { Compliment, RegisteredArtist } from '@types';
import { StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import { useUpdateComplimentData } from '../../hooks';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;
const nameHeight = 34;
const itemHeight = 267;

const Playlist = ({ playlist, index }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const { updateComplimentData } = useUpdateComplimentData();
  const firstTimeRef = useRef(true);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const setComplimentData = useCallback(
    (currentItem: RegisteredArtist) => {
      if (!currentItem) return;
      const { id, thumbnailUrl, name } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id,
          url: thumbnailUrl,
        },
        section: 'ARTISTS',
        version: 2,
        meta: {
          artists: {
            url: thumbnailUrl,
            id,
            name,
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

      const currentItem = viewableItems[0].item as RegisteredArtist;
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
    if (playlist.length > 0 && firstTimeRef.current) {
      setComplimentData(playlist[index]);
      firstTimeRef.current = false;
    }
  }, [playlist, index, setComplimentData]);

  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage
        source={{ uri: item.thumbnailUrl }}
        style={{
          width: itemWidth,
          height: itemHeight - nameHeight,
        }}
      />
      <View style={styles.nameView}>
        <StyledText numberOfLines={1} style={styles.nameText} variant="b2-m">
          {item.name}
        </StyledText>
      </View>
    </View>
  );

  return (
    <View style={{ gap: 12, flex: 1 }}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={playlist}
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

export default Playlist;
