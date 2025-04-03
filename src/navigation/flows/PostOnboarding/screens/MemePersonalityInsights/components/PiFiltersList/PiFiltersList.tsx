import { Animated, Dimensions, FlatList, Platform, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Show } from '@components';
import { dimensions } from '@foundation';
import EmptyPiFilterListView from '../EmptyPiFilterListView';
import PiListFooterCard from '../PiListFooterCard';
import PiListHeaderCard from '../PiListHeaderCard';

const { height } = Dimensions.get('window');

const PiFiltersList = ({
  onTapShareWithFriends,
  onTapShareFeedback,
  showEmptyView,
  tabTitle,
  onTapAddPi,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const cards = Array.from({ length: 10 }, (_, i) => `Card ${i + 1}`);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [showShareButton, setShowShareButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [cardHeights, setCardHeights] = useState<number[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollRef = useRef(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (activeIndex === 0 && autoScrollRef.current) {
        setActiveIndex(1);
        requestAnimationFrame(() => {
          const offset = cardHeights[0] || 200;
          flatListRef.current?.scrollToOffset({
            offset,
            animated: true,
          });
          scrollY.setValue(offset);
        });
      }
      autoScrollRef.current = false;
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [activeIndex, cardHeights, scrollY]);

  useEffect(() => {
    if (activeIndex === 0 && autoScrollRef.current && cardHeights.length > 0) {
      const offset = cardHeights[0] || 200;
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({ offset, animated: true });
        setActiveIndex(1);
      }, 2000);
      autoScrollRef.current = false;
    }
  }, [activeIndex, cardHeights]);

  const handleCardLayout = (
    event: { nativeEvent: { layout: { height: number } } },
    index: number
  ) => {
    const { height } = event.nativeEvent.layout;
    setCardHeights((prevHeights) => {
      const updatedHeights = [...prevHeights];
      updatedHeights[index] = height;
      return updatedHeights;
    });
  };

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout;
    const listener = scrollY.addListener(() => {
      setShowShareButton(false);
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      scrollTimeout = setTimeout(() => {
        setShowShareButton(true);
      }, 100);
    });
    return () => {
      scrollY.removeListener(listener);
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
    };
  }, [scrollY]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: showShareButton ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, showShareButton]);

  const renderItem = useCallback(
    ({ index }) => {
      const cardHeight = cardHeights[index] || 400;
      const inputRange = [
        (index - 1) * cardHeight,
        index * cardHeight,
        (index + 1) * cardHeight,
      ];
      const scale =
        activeIndex === 0 && index < 2
          ? 1
          : scrollY.interpolate({
              inputRange,
              outputRange: [0.9, 1, 0.9],
              extrapolate: 'clamp',
            });
      const opacity =
        activeIndex === 0 && index < 2
          ? 1
          : scrollY.interpolate({
              inputRange,
              outputRange: [0.22, 1, 0.22],
              extrapolate: 'clamp',
            });
      return (
        <Animated.View
          style={{
            transform: [{ scale }],
            opacity,
          }}
          onLayout={(event) => handleCardLayout(event, index)}
        >
          <Show
            when={index === 0}
            fallback={
              <Show
                when={index + 1 !== cards.length}
                fallback={
                  <PiListFooterCard onTapShareFeedback={onTapShareFeedback} />
                }
              >
                <View style={styles.cardsWrap}>
                  <PersonalityInsightsMainCard
                    isForAddProfile={tabTitle === 'Added to profile'}
                  />
                </View>
              </Show>
            }
          >
            <PiListHeaderCard />
          </Show>
        </Animated.View>
      );
    },
    [
      activeIndex,
      cardHeights,
      cards.length,
      onTapShareFeedback,
      scrollY,
      tabTitle,
    ]
  );

  console.log(activeIndex);
  const offsets = useMemo(
    () =>
      cardHeights.reduce((acc, height, index) => {
        const previousOffset = acc[index - 1] || 0;
        acc.push(previousOffset + height);
        return acc;
      }, [] as number[]),
    [cardHeights]
  );

  const getItemLayout = (data, index) => ({
    length: cardHeights[index] || 400,
    offset: offsets[index],
    index,
  });

  const contentContainerStyle = useMemo(() => {
    return {
      paddingTop: activeIndex === 0 ? 0 : height * 0.225,
      paddingBottom: activeIndex === 0 ? 0 : height * 0.225,
    };
  }, [activeIndex]);

  return (
    <Show
      fallback={<EmptyPiFilterListView onTapAddPi={onTapAddPi} />}
      when={!showEmptyView}
    >
      <View style={styles.wrapper}>
        <Animated.FlatList
          ref={flatListRef}
          disableIntervalMomentum
          bounces={false}
          contentContainerStyle={contentContainerStyle}
          data={cards}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          keyExtractor={(item, index) => `${item}-${index}`}
          pagingEnabled={false}
          renderItem={renderItem}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          snapToAlignment="center"
          snapToOffsets={offsets.length === cards.length ? offsets : undefined}
          getItemLayout={
            offsets.length === cards.length ? getItemLayout : undefined
          }
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          onScrollEndDrag={(event) => {
            const offsetY = event.nativeEvent.contentOffset.y;
            const closestIndex = offsets.reduce(
              (prevIndex, currentOffset, index) =>
                Math.abs(currentOffset - offsetY) <
                Math.abs(offsets[prevIndex] - offsetY)
                  ? index
                  : prevIndex,
              0
            );
            // flatListRef.current?.scrollToOffset({
            //   offset: offsets[closestIndex],
            //   animated: true,
            // });
            setActiveIndex(closestIndex);
          }}
        />
        {showShareButton ? (
          <Animated.View
            style={[
              styles.shareButton,
              { bottom: dimensions[10], opacity: fadeAnim },
            ]}
          >
            <ShareWithFriendsButton onTapShare={onTapShareWithFriends} />
          </Animated.View>
        ) : null}
      </View>
    </Show>
  );
};

export default PiFiltersList;

// snapToOffsets={cardHeights.map((height, i) => i * height)}
// keyboardShouldPersistTaps="handled"
// onMomentumScrollEnd={() => setShowShareButton(true)}
