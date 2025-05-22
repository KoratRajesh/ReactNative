import { Animated, Dimensions, Platform, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import styles from './styles';
import { Props } from './types';
import Header from '../Header';
import Footer from '../Footer';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const PhotoDump = ({
  photos,
  index,
  onTapClose,
  showCompliment,
  onTapCompliment,
}: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const firstTimeRef = useRef(true);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (!viewableItems.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedIndex(viewableItems[0].index);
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

  useEffect(() => {
    if (photos.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [photos, index]);

  const renderTile = ({ item }) => (
    <View style={styles.item}>
      <FastImage
        source={{ uri: item.photoUrl }}
        style={[
          styles.imageWrap,
          {
            width: itemWidth,
          },
        ]}
      />
    </View>
  );

  const onTapBackward = () => {
    flatlistRef.current?.scrollToOffset({
      animated: true,
      offset: (itemWidth + gap) * (selectedIndex - 1),
    });
  };

  const onTapForward = () => {
    flatlistRef.current?.scrollToOffset({
      animated: true,
      offset: (itemWidth + gap) * (selectedIndex + 1),
    });
  };

  const onClickcompliment = () => {
    onTapCompliment(selectedIndex);
  };

  return (
    <View style={styles.wrap}>
      <Header
        title={`${selectedIndex + 1}/${photos.length} photos`}
        onTapClose={onTapClose}
      />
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
      <Footer
        currentIndex={selectedIndex}
        showCompliment={showCompliment}
        totalItem={photos.length}
        onTapBackward={onTapBackward}
        onTapCompliment={onClickcompliment}
        onTapForward={onTapForward}
      />
    </View>
  );
};

export default PhotoDump;
