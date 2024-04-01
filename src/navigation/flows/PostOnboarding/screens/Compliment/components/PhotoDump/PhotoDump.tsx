import { Animated, Dimensions, Platform, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Compliment from '../Compliment';
import { Props } from './types';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { ComplimentContext } from '../../ComplimentScreen';
import { OtherUserMedia } from '@api/v3/matches/types';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const PhotoDump = ({ photos, reactToMatch }: Props) => {
  const { index } = useContext(ComplimentContext);
  const flatlistRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<OtherUserMedia[]>([]);

  const onPressSend = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { photoUrl, userMediaId, thumbnailUrl } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id: userMediaId ?? 0,
        url: photoUrl ?? '',
      },
      message,
      section: 'PHOTO_DUMP',
      version: 2,
      meta: {
        photoDump: {
          id: userMediaId ?? 0,
          url: photoUrl ?? '',
          thumbnailUrl: thumbnailUrl ?? '',
        },
      },
    });
  };

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setVisibleItems(viewableItems.map(({ item }) => item));
  }, []);

  useEffect(() => {
    setVisibleItems(photos.map((artist) => artist));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage
        source={{ uri: item.photoUrl }}
        style={{
          width: itemWidth,
          aspectRatio: 1,
          borderRadius: 12,
        }}
      />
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
      <View style={styles.compliment}>
        <Compliment section="photoDump" onPressSend={onPressSend} />
      </View>
    </View>
  );
};

export default PhotoDump;
