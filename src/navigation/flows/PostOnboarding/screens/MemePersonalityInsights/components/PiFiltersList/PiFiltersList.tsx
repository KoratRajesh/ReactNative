import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Dimensions, FlatList, View } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import EmptyPiFilterListView from '../EmptyPiFilterListView';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import PiListFooterCard from '../PiListFooterCard';
import PiListHeaderCard from '../PiListHeaderCard';
import { Props } from './types';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import { Show } from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import { useFetchMemeInsightsQuery } from '@hooks';

const { height } = Dimensions.get('window');

const PiFiltersList = ({
  onTapShareWithFriends,
  onTapShareFeedback,
  showEmptyView,
  tabTitle,
  onTapAddPi,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollY = useRef(new Animated.Value(0)).current;
  const [showShareButton, setShowShareButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [cardHeights, setCardHeights] = useState<number[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollRef = useRef(true);

  const { data } = useFetchMemeInsightsQuery();

  const insights = useMemo(() => {
    return data?.insights ?? [];
  }, [data?.insights]);

  let filter: string | null = null;
  switch (tabTitle) {
    case `That's me`:
      filter = 'RELATABLE';
      break;
    case `All`:
      filter = 'ALL';
  }
  console.log('filter', filter);

  const filteredData = useMemo(() => {
    if (filter === 'ALL') return insights;
    return insights.filter((i) => i.status === filter);
  }, [filter, insights]);

  console.log(filteredData.length, 'data');
  useEffect(() => {
    const timeout = setTimeout(() => {
      const heights = cardHeights;
      if (activeIndex === 0 && autoScrollRef.current) {
        setActiveIndex(1);
        console.log('heights', heights[0]);
        flatListRef.current?.scrollToOffset({
          offset: heights[0] || 200,
          animated: true,
        });
      }
      autoScrollRef.current = false;
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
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
      if (activeIndex !== 0 && activeIndex !== filteredData.length + 1)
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
  }, [activeIndex, filteredData.length, scrollY]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: showShareButton ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, showShareButton]);

  console.log('active index', activeIndex);

  const renderItem = useCallback(
    ({ index }) => {
      const isHeaderCard = index === 0;
      const isFooterCard = index === filteredData.length + 1;
      const cardHeight = cardHeights[index] || 200;

      // Fixed interpolation ranges - use properly calculated heights
      const inputRange = [
        Math.max(0, (index - 1) * cardHeight) - height * 0.225,
        index * cardHeight,
        (index + 1) * cardHeight + height * 0.225,
      ];

      // Improved scale interpolation
      const scale = scrollY.interpolate({
        inputRange,
        outputRange: [0.9, 1, 0.9],
        extrapolate: 'clamp',
      });

      // Improved opacity interpolation
      const opacity = scrollY.interpolate({
        inputRange,
        outputRange: [0.22, 1, 0.22],
        extrapolate: 'clamp',
      });

      return (
        <Animated.View
          style={{
            transform: [{ scale: isHeaderCard || isFooterCard ? 1 : scale }],
            opacity: isHeaderCard || isFooterCard ? 1 : opacity,
          }}
          onLayout={(event) => handleCardLayout(event, index)}
        >
          {index == 0 ? (
            <PiListHeaderCard />
          ) : index !== filteredData.length + 1 ? (
            <View style={styles.cardsWrap}>
              <PersonalityInsightsMainCard
                insight={filteredData[index - 1]}
                isForAddProfile={tabTitle === 'Added to profile'}
                onTapShareButton={onTapShareWithFriends}
              />
            </View>
          ) : (
            <PiListFooterCard
              isActive={activeIndex == index}
              onTapShareFeedback={onTapShareFeedback}
            />
          )}
        </Animated.View>
      );
    },
    [
      filteredData,
      cardHeights,
      scrollY,
      tabTitle,
      onTapShareWithFriends,
      activeIndex,
      onTapShareFeedback,
    ]
  );

  const offsets = useMemo(() => {
    let cumulativeOffset = 0;
    return cardHeights.map((height) => {
      const offset = cumulativeOffset;
      cumulativeOffset += height;
      return offset;
    });
  }, [cardHeights]);

  return (
    <Show
      fallback={<EmptyPiFilterListView onTapAddPi={onTapAddPi} />}
      when={!showEmptyView}
    >
      <View style={styles.wrapper}>
        <Animated.FlatList
          ref={flatListRef}
          disableIntervalMomentum
          pagingEnabled
          data={['', ...filteredData, '']}
          decelerationRate={'fast'}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          scrollEventThrottle={8}
          showsVerticalScrollIndicator={false}
          snapToAlignment="center"
          contentContainerStyle={{
            paddingTop: activeIndex === 0 ? 0 : height * 0.225,
            paddingBottom:
              activeIndex === filteredData.length + 1 || activeIndex === 0
                ? 0
                : height * 0.225,
          }}
          snapToOffsets={
            offsets.length === filteredData.length + 2 ? offsets : undefined
          }
          onMomentumScrollEnd={(event) => {
            const offsetY = event.nativeEvent.contentOffset.y;

            // Find the closest snap point to the current scroll position
            let closestIndex = 0;
            let minDistance = Number.MAX_VALUE;

            offsets.forEach((offset, index) => {
              const distance = Math.abs(offset - offsetY);
              if (distance < minDistance) {
                minDistance = distance;
                closestIndex = index;
              }
            });

            // Ensure we snap properly
            if (flatListRef.current && offsets[closestIndex] !== undefined) {
              // flatListRef.current.scrollToOffset({
              //   offset: offsets[closestIndex],
              //   animated: true,
              // });
            }
            console.log('closest', closestIndex);
            if (closestIndex !== 0) setActiveIndex(closestIndex);
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
        />
        {showShareButton ? (
          <Animated.View
            style={[
              styles.shareButton,
              { bottom: dimensions[10], opacity: fadeAnim },
            ]}
          >
            <ShareWithFriendsButton
              onTapShare={() => {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.MemeInsightCard,
                  eventName: 'Share outside card',
                });
                if (
                  activeIndex !== 0 &&
                  activeIndex != filteredData.length + 1
                ) {
                  onTapShareWithFriends(filteredData[activeIndex - 1]);
                }
              }}
            />
          </Animated.View>
        ) : null}
      </View>
    </Show>
  );
};

export default PiFiltersList;

// scrollEventThrottle={16}
// bounces={false}
// snapToOffsets={cardHeights.map((height, i) => i * height)}
// keyboardShouldPersistTaps="handled"
// onMomentumScrollEnd={() => setShowShareButton(true)}
