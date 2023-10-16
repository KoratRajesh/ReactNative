import { Animated, Dimensions, Platform, View, ViewToken } from 'react-native';
import FastImage from 'react-native-fast-image';
import Compliment from '../Compliment';
import { PovMemes, Props } from './types';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { ComplimentContext } from '../../ComplimentScreen';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const Memes = ({ povMemes, reactToMatch }: Props) => {
  const { index } = useContext(ComplimentContext);
  const flatlistRef = useRef<FlatList>(null);
  const [visibleItems, setVisibleItems] = useState<PovMemes[]>([]);

  const onPressSend = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { contentUrl, postId } = visibleItems[0];
    reactToMatch({
      complimentedOnAsset: {
        id: postId ?? 0,
        url: contentUrl,
      },
      message,
      section: 'POV_MEMES',
    });
  };
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '70%',
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setVisibleItems(viewableItems.map(({ item }) => item));
      }
    },
    []
  );

  useEffect(() => {
    setVisibleItems(povMemes.map((artist) => artist));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (index > 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }
  }, [index]);

  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage
        source={{ uri: item.contentUrl }}
        style={{
          width: itemWidth,
          aspectRatio: 1,
          borderRadius: 12,
        }}
      />
    </View>
  );

  return (
    <View style={{ gap: 12 }}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={povMemes}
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
        <Compliment section="watchList" onPressSend={onPressSend} />
      </View>
    </View>
  );
};

export default Memes;
