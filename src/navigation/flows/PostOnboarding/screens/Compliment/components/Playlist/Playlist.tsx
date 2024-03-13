import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Platform, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

import { RegisteredArtist } from '@types';
import { StyledText } from '@components';

import Compliment from '../Compliment';
import { ComplimentContext } from '../../ComplimentScreen';

import { Props } from './types';
import styles from './styles';
import { colors } from '@foundation';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 4 * smallW + 3 * gutter;
const gap = gutter;

const Playlist = ({ playlist, reactToMatch }: Props) => {
  const { index } = useContext(ComplimentContext);
  const flatlistRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<RegisteredArtist[]>([]);

  const onPressSend = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { id, thumbnailUrl } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id,
        url: thumbnailUrl,
      },
      message,
      section: 'ARTISTS',
      version: 2,
      meta: {
        artists: {
          url: thumbnailUrl,
          id,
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
    setVisibleItems(playlist.map((artist) => artist));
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
        source={{ uri: item.thumbnailUrl }}
        style={{
          width: itemWidth,
          aspectRatio: 1,
          borderRadius: 12,
        }}
      />
      <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
        {item.name}
      </StyledText>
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
      <View style={styles.compliment}>
        <Compliment section="artists" onPressSend={onPressSend} />
      </View>
    </View>
  );
};

export default Playlist;
