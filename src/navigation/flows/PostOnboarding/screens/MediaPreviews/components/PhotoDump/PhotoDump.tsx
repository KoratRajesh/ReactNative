import * as Haptics from 'expo-haptics';

import { Animated, Dimensions, Platform, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReanimatedAnimated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import Footer from '../Footer';
import Header from '../Header';
import { OtherUserMedia } from '@api/v3/matches/types';
import { Props } from './types';
import { Show, StyledText } from '@components';
import styles from './styles';

const { width } = Dimensions.get('window');
const itemWidth = width - 40;
const gap = 12;

export const ZoomableImage = ({ uri, style }) => {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedScale = useSharedValue(1);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .maxPointers(1)
    .shouldCancelWhenOutside(false)
    .enabled(false)
    .onStart(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    })
    .onUpdate((event) => {
      if (scale.value > 1.1) {
        translateX.value = savedTranslateX.value + event.translationX;
        translateY.value = savedTranslateY.value + event.translationY;
      }
    })
    .onEnd(() => {
      if (scale.value <= 1.1) {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      } else {
        const maxTranslate = (itemWidth * (scale.value - 1)) / 2;
        if (Math.abs(translateX.value) > maxTranslate) {
          translateX.value = withSpring(
            translateX.value > 0 ? maxTranslate : -maxTranslate
          );
        }
        if (Math.abs(translateY.value) > maxTranslate) {
          translateY.value = withSpring(
            translateY.value > 0 ? maxTranslate : -maxTranslate
          );
        }
      }
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      savedScale.value = scale.value;
    })
    .onUpdate((event) => {
      if (event.numberOfPointers >= 2) {
        const newScale = savedScale.value * event.scale;
        scale.value = Math.max(1, Math.min(3, newScale));

        if (scale.value <= 1.1) {
          translateX.value = withSpring(0);
          translateY.value = withSpring(0);
        }
      }
    })
    .onEnd(() => {
      scale.value = withTiming(1, { duration: 200 });
      translateX.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(0, { duration: 200 });
    });

  const composedGestures = Gesture.Simultaneous(pinchGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
    };
  });

  return (
    <ReanimatedAnimated.View style={[style, { overflow: 'hidden' }]}>
      <GestureDetector gesture={composedGestures}>
        <ReanimatedAnimated.View
          style={[{ flex: 1, overflow: 'hidden' }, animatedStyle]}
        >
          <FastImage resizeMode="cover" source={{ uri }} style={{ flex: 1 }} />
        </ReanimatedAnimated.View>
      </GestureDetector>
    </ReanimatedAnimated.View>
  );
};

const PhotoDump = ({
  photos = [],
  index,
  onTapClose,
  showCompliment,
  onTapCompliment,
  showSendMessage,
  onTapSendReply,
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
    let timeout: ReturnType<typeof setTimeout>;
    if (index > 0) {
      timeout = setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [index]);

  useEffect(() => {
    if (photos.length > 0 && firstTimeRef.current) {
      firstTimeRef.current = false;
    }
  }, [photos, index]);

  const hasAnyCaption = photos.some((p) => !!p.caption && p.caption.length > 0);
  const totalItemHeight = 437 + (hasAnyCaption ? 71 : 0);
  const renderTile = ({
    item,
    index,
  }: {
    item: OtherUserMedia;
    index: number;
  }) => {
    const hasCaption = !!item.caption && item.caption.length > 0;
    const isLast = index === photos.length - 1;
    return (
      <View style={{ height: totalItemHeight }}>
        <Show when={hasCaption}>
          <View style={[styles.captionView, { width: itemWidth }]}>
            <StyledText style={styles.captionText}>{item.caption}</StyledText>
          </View>
        </Show>
        <ZoomableImage
          uri={item.photoUrl}
          style={[
            styles.item,
            { marginTop: hasCaption ? -28 : 0 },
            isLast && { marginRight: 0 },
          ]}
        />
      </View>
    );
  };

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
        disableIntervalMomentum
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.contentContainerStyle}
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
        showSendMessage={showSendMessage}
        totalItem={photos.length}
        onTapBackward={onTapBackward}
        onTapCompliment={onClickcompliment}
        onTapForward={onTapForward}
        onTapSendReply={() => onTapSendReply?.(selectedIndex)}
      />
    </View>
  );
};

export default PhotoDump;
