import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Dimensions, FlatList, View } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchMemeInsightsQuery,
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  useShareInsightMutation,
} from '@hooks';

import EmptyPiFilterListView from '../EmptyPiFilterListView';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import PiListFooterCard from '../PiListFooterCard';
import PiListHeaderCard from '../PiListHeaderCard';
import { Props } from './types';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import { Show } from '@components';
import { addScreenshotListener } from 'react-native-detector';
import { dimensions } from '@foundation';
import styles from './styles';
import { MemeInsight } from '@api/v2/meme-insights/types';

const { height } = Dimensions.get('window');

const PiFiltersList = ({
  onTapShareWithFriends,
  // onTapShareFeedback,
  showEmptyView,
  tabTitle,
  onPressInfo,
  onTapAddPi,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollY = useRef(new Animated.Value(0)).current;
  const [showShareButton, setShowShareButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [cardHeights, setCardHeights] = useState<number[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollRef = useRef(true);

  const { mutateAsync: removeInsight } = useInsightAddtToProfileMutation({
    onSuccess: () => {
      console.log('=====>');
    },
  });

  const { mutate } = useShareInsightMutation();
  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  //State ===>
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  //Map tabTitle to API insight type ===>
  const getInsightsType = (
    tab: string
  ): 'ALL' | 'RELATABLE' | 'NOT_REACTED' | undefined => {
    switch (tab) {
      case 'All':
        return 'ALL';
      case "That's me":
        return 'RELATABLE';
      case 'Not reviewed':
        return 'NOT_REACTED';
      default:
        return undefined;
    }
  };
  const insightsType = getInsightsType(tabTitle);

  //API Call (only enabled for paginated tabs) ===>
  const { data } = useFetchMemeInsightsQuery(
    insightsType
      ? {
          params: {
            cursor,
            direction: 'next',
            insights_type: insightsType,
            limit: 10,
          },
        }
      : { enabled: false } // "Added to profile" should not call this
  );

  // === Combine API or static data based on tabTitle ===
  useEffect(() => {
    console.log('=====> 4444');
    if (tabTitle === 'Added to profile') {
      setInsightList(myInsights);
      setHasMore(false); // No pagination
      return;
    }
    if (data?.insights) {
      let newData: MemeInsight[] = [];
      if (tabTitle === 'All') {
        newData = data.insights.all ?? [];
      } else if (tabTitle === 'Not reviewed') {
        newData = data.insights.notReacted ?? [];
      } else if (tabTitle === "That's me") {
        newData = data.insights.relatable ?? [];
      }
      if (newData.length === 0) {
        setHasMore(false);
        return;
      }
      // setInsightList((prev) => [...prev, ...newData]);
      // setHasMore(newData.length === 10);
      // const lastItem = newData[newData.length - 1];
      // const newCursor = lastItem?.createdAt
      //   ? String(lastItem.createdAt)
      //   : undefined;
      // if (newCursor && newCursor !== cursor) {
      // setCursor(newCursor);
      setCursor('');
      // }
    }
  }, [data, tabTitle, myInsights, cursor]);

  //Load More Insights... (triggered on scroll) ===>
  const loadMore = () => {
    if (isLoading || !hasMore || tabTitle === 'Added to profile') return;
    setIsLoading(true);
    //API CALL
    setIsLoading(false);
  };

  const filteredData = useMemo(() => {
    if (!data) return [];
    let baseData: MemeInsight[] = [];
    if (tabTitle === 'All') baseData = data.insights.all;
    else if (tabTitle === 'Not reviewed') baseData = data.insights.notReacted;
    else if (tabTitle === `That's me`) baseData = data.insights.relatable;
    else if (tabTitle === `Added to profile`) baseData = myInsights;
    return baseData ?? [];
  }, [data, myInsights, tabTitle]);
  const [insightList, setInsightList] = useState<MemeInsight[]>(filteredData);

  useEffect(() => {
    console.log('=====> 5555');
    const timeout = setTimeout(() => {
      const heights = cardHeights;
      if (activeIndex === 0 && autoScrollRef.current) {
        setActiveIndex(1);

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

  const activeIndexRef = useRef(activeIndex);

  useEffect(() => {
    console.log('=====> 2222');
    activeIndexRef.current = activeIndex;

    if (
      activeIndexRef.current !== 0 &&
      activeIndexRef.current !== filteredData.length + 1
    ) {
      setTimeout(() => {
        setShowShareButton(true);
      }, 100);
    } else {
      setShowShareButton(false);
    }
  }, [activeIndex, filteredData.length]);

  useEffect(() => {
    console.log('=====> 1111');
    const userDidScreenshot = () => {
      if (activeIndex - 1 < filteredData.length) {
        mutate({
          insightId: filteredData[activeIndex - 1].id,
          shareUrl: '',
          type: 'screenshot',
        });
      }
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [activeIndex, filteredData, mutate]);
  // useEffect(() => {
  //   let scrollTimeout: NodeJS.Timeout;
  //   const listener = scrollY.addListener(() => {
  //     setShowShareButton(false);
  //     if (scrollTimeout) {
  //       clearTimeout(scrollTimeout);
  //     }
  //     if (
  //       activeIndexRef.current !== 0 &&
  //       activeIndexRef.current !== filteredData.length + 1
  //     ) {
  //       scrollTimeout = setTimeout(() => {
  //         setShowShareButton(true);
  //       }, 100);
  //       console.log('setting', activeIndexRef.current);
  //     } else {
  //       setShowShareButton(false);
  //     }
  //   });
  //   return () => {
  //     scrollY.removeListener(listener);
  //     // if (scrollTimeout) {
  //     //   clearTimeout(scrollTimeout);
  //     // }
  //   };
  // }, [activeIndex, filteredData.length, scrollY]);

  // useEffect(() => {

  // }, [activeIndex]);
  useEffect(() => {
    console.log('=====> 3333');
    Animated.timing(fadeAnim, {
      toValue: showShareButton ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, showShareButton]);
  const offsets = useMemo(() => {
    let cumulativeOffset = 0;
    return cardHeights.map((height) => {
      const offset = cumulativeOffset;
      cumulativeOffset += height;
      return offset;
    });
  }, [cardHeights]);

  const onTapRemoveInsite = useCallback(
    async (insightId: number) => {
      try {
        const updatedInsights = myInsights.filter(
          (insight) => insight.id !== insightId
        );
        await removeInsight({ myInsights: updatedInsights });
        setInsightList((prev) =>
          prev.filter((insight) => insight.id !== insightId)
        );
      } catch (error) {
        console.error('Error removing insight:', error);
      }
    },
    [myInsights, removeInsight]
  );

  // const onTapRemoveInsite = useCallback(
  //   (insightId: number) => {
  //     const filteredInsights = myInsights.filter(
  //       (insight) => insight.id !== insightId
  //     );
  //     removeInsight({ myInsights: filteredInsights });
  //   },
  //   [myInsights, removeInsight]
  // );

  const renderItem = useCallback(
    ({ index }) => {
      const isHeaderCard = index === 0;
      const isFooterCard = index === filteredData.length + 1;
      const cardHeight = cardHeights[index] || 200;
      const totalItems = filteredData.length + 2; // Includes header and footer

      const prevOffset = index > 0 ? offsets[index - 1] : 0;
      const currOffset = offsets[index] || prevOffset + cardHeight;
      const nextOffset =
        index < totalItems - 1 ? offsets[index + 1] : currOffset + cardHeight; // Prevent undefined

      // Fixed interpolation ranges - use properly calculated heights
      let inputRange = [] as number[];

      if (!currOffset || !nextOffset) {
        inputRange = [
          Math.max(0, (index - 1) * cardHeight) - height * 0.225,
          index * cardHeight,
          (index + 1) * cardHeight + height * 0.225,
        ];
      } else {
        inputRange = [prevOffset, currOffset, nextOffset];
      }
      // Improved scale interpolation
      const scale = scrollY.interpolate({
        inputRange,
        outputRange: [0.9, 1, 0.9],
        extrapolate: 'clamp',
      });

      // Improved opacity interpolation
      const opacity = scrollY.interpolate({
        inputRange,
        outputRange: [0.1, 1, 0.1],
        extrapolate: 'clamp',
      });

      return (
        <Animated.View
          style={{
            transform: [{ scale: isHeaderCard || isFooterCard ? 1 : scale }],
            opacity: isHeaderCard ? 1 : opacity,
          }}
          onLayout={(event) => handleCardLayout(event, index)}
        >
          {index == 0 ? (
            <PiListHeaderCard onPressInfo={onPressInfo} />
          ) : index !== filteredData.length + 1 ? (
            <View style={styles.cardsWrap}>
              <PersonalityInsightsMainCard
                insight={filteredData[index - 1]}
                // isForAddProfile={tabTitle === 'Added to profile'}
                onTapShareButton={onTapShareWithFriends}
                onTapRemove={() =>
                  onTapRemoveInsite(filteredData[index - 1].id)
                }
              />
            </View>
          ) : (
            <PiListFooterCard />
          )}
        </Animated.View>
      );
    },
    [
      filteredData,
      cardHeights,
      offsets,
      scrollY,
      onPressInfo,
      onTapShareWithFriends,
      onTapRemoveInsite,
    ]
  );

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
          bounces={false}
          data={['', ...insightList, ...(hasMore ? [] : [''])]}
          decelerationRate={'fast'}
          renderItem={renderItem}
          scrollEventThrottle={8}
          showsVerticalScrollIndicator={false}
          snapToAlignment="center"
          contentContainerStyle={{
            paddingTop: activeIndex === 0 ? 0 : height * 0.225,
            paddingBottom: 0,
          }}
          keyExtractor={(item, index) => {
            if (
              index != 0 &&
              item?.id != null &&
              index != filteredData.length + 1
            ) {
              return item.id.toString();
            } else {
              return index.toString();
            }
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

            if (closestIndex !== 0) setActiveIndex(closestIndex);
            if (closestIndex >= insightList.length - 3 && hasMore) {
              loadMore();
            }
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
