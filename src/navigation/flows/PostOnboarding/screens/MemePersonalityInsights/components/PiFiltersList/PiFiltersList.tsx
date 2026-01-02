import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  usePaginatedMemeInsightsQuery,
  useShareInsightMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, Platform, View } from 'react-native';

import { MemeInsight } from '@api/v2/meme-insights/types';
import { Show } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import { dimensions } from '@foundation';
import { addScreenshotListener } from 'react-native-detector';
import Toast from 'react-native-toast-message';
import AddInsightInProfileModal from '../AddInsightInProfileModal';
import EmptyPiFilterListView from '../EmptyPiFilterListView';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import PiListFooterCard from '../PiListFooterCard';
import PiListHeaderCard from '../PiListHeaderCard';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import styles from './styles';
import { InsightFilter, Props } from './types';

const { height } = Dimensions.get('window');

const PiFiltersList = ({
  onTapShareWithFriends,
  // onTapShareFeedback,
  tabTitle,
  onPressInfo,
  onTapAddPi,
  onTapAddMoreInsight,
  onPressSeePreview,
}: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollY = useRef(new Animated.Value(0)).current;
  const [showShareButton, setShowShareButton] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [cardHeights, setCardHeights] = useState<number[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollRef = useRef(true);
  const [showAddInsightModal, setShowAddInsightModal] = useState(false);
  const [insightForAddProfile, setInsightForAddProfile] =
    useState<MemeInsight | null>(null);
  const { mutateAsync: addRemoveInsight } = useInsightAddtToProfileMutation({
    onSuccess: () => {},
  });
  const { mutate } = useShareInsightMutation();
  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const isEmpty = myInsights.length === 0 && tabTitle === 'Visible on profile';
  const getInsightsType = (
    tab: InsightFilter
  ): 'ALL' | 'RELATABLE' | 'NOT_REACTED' | undefined => {
    switch (tab) {
      case 'All':
        return 'ALL';
      case 'That’s me':
        return 'RELATABLE';
      case 'To review':
        return 'NOT_REACTED';
      default:
        return undefined;
    }
  };
  const insightsType = getInsightsType(tabTitle) ?? 'ALL';

  const {
    data: insightData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedMemeInsightsQuery({
    insights_type: insightsType,
    enabled: tabTitle !== 'Visible on profile',
  });

  const type =
    insightsType === 'ALL'
      ? 'all'
      : insightsType === 'RELATABLE'
      ? 'relatable'
      : 'notReacted';
  const filteredData = useMemo(() => {
    if (tabTitle === 'Visible on profile') return myInsights;
    if (!insightData?.pages) return [];
    return insightData.pages.flatMap((page) => page.insights?.[type] ?? []);
  }, [insightData?.pages, myInsights, tabTitle, type]);

  //Load More Insights... (triggered on scroll) ===>
  const loadMore = () => {
    console.log('======> load more', hasNextPage, isFetchingNextPage);
    if (tabTitle === 'Visible on profile') return;
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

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
    // Only enable screenshot detection if there are insights to track
    if (filteredData.length === 0) return;

    const userDidScreenshot = () => {
      const currentInsight = filteredData[activeIndex - 1];
      if (currentInsight?.id != undefined) {
        // Use requestIdleCallback for better performance
        if (typeof requestIdleCallback !== 'undefined') {
          requestIdleCallback(() => {
            mutate({
              insightId: currentInsight.id,
              shareUrl: '',
              type: 'screenshot',
            });
          });
        } else {
          // Fallback for environments without requestIdleCallback
          setTimeout(() => {
            mutate({
              insightId: currentInsight.id,
              shareUrl: '',
              type: 'screenshot',
            });
          }, 0);
        }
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

  const onTapRemoveInsite = useCallback(
    async (insightId: number) => {
      try {
        const updatedInsights = myInsights.filter(
          (insight) => insight.id !== insightId
        );
        await addRemoveInsight({ myInsights: updatedInsights });
        // setInsightList((prev) =>
        //   prev.filter((insight) => insight.id !== insightId)
        // );
      } catch (error) {
        console.error('Error removing insight:', error);
      }
    },
    [myInsights, addRemoveInsight]
  );
  const onTapAddInsight = useCallback(async (insight: MemeInsight) => {
    setInsightForAddProfile(insight);
    setShowAddInsightModal(true);
  }, []);

  const onPressAddInsight = useCallback(async () => {
    setShowAddInsightModal(false);
    if (!insightForAddProfile) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightCard,
      eventName: 'Add to profile',
      properties: {
        promptId: insightForAddProfile.promptId,
      },
    });
    const updatedInsights = [...myInsights, insightForAddProfile];
    await addRemoveInsight({ myInsights: updatedInsights });
    Toast.show({
      type: 'successToast',
      text1: `Successfully added to your profile. Want to check it out?`,
    });
  }, [addRemoveInsight, insightForAddProfile, myInsights]);

  const onTapRemove = useCallback(
    (insightID: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeInsightCard,
        eventName: 'Remove from profile',
      });
      onTapRemoveInsite(insightID);
    },
    [onTapRemoveInsite]
  );

  useEffect(() => {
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

  useEffect(() => {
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
  }, [activeIndex, cardHeights, offsets]);

  const renderItem = useCallback(
    ({ index }) => {
      // const isHeaderCard = index === 0;
      const isFooterCard = index === filteredData.length + 1;
      const cardHeight = cardHeights[index] || 200;
      const totalItems = filteredData.length + 2; // Includes header and footer

      // const prevOffset = index > 0 ? offsets[index - 1] : 0;
      const prevOffset = offsets[index - 1];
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
            transform: [{ scale: isFooterCard ? 1 : scale }],
            opacity: opacity,
          }}
          onLayout={(event) => handleCardLayout(event, index)}
        >
          {index == 0 ? (
            <View style={styles.cardsWrap}>
              <PiListHeaderCard
                isInFocus={activeIndex === index}
                tabTitle={tabTitle}
                onPressInfo={onPressInfo}
                onPressSeePreview={onPressSeePreview}
              />
            </View>
          ) : index !== filteredData.length + 1 ? (
            <View style={styles.cardsWrap}>
              <PersonalityInsightsMainCard
                insight={filteredData[index - 1]}
                onTapAddMore={onTapAddMoreInsight}
                onTapRemove={() => onTapRemove(filteredData[index - 1].id)}
                onTapShareButton={onTapShareWithFriends}
                onThatsMeSuccess={() =>
                  onTapAddInsight(filteredData[index - 1])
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
      activeIndex,
      tabTitle,
      onPressInfo,
      onPressSeePreview,
      onTapAddInsight,
      onTapAddMoreInsight,
      onTapShareWithFriends,
      onTapRemove,
    ]
  );

  return (
    <>
      <Show
        fallback={<EmptyPiFilterListView onTapAddPi={onTapAddPi} />}
        when={!isEmpty}
      >
        <View style={styles.wrapper}>
          <Animated.FlatList
            ref={flatListRef}
            disableIntervalMomentum
            bounces={false}
            decelerationRate={'fast'}
            pagingEnabled={Platform.OS === 'android'}
            renderItem={renderItem}
            scrollEventThrottle={8}
            showsVerticalScrollIndicator={false}
            snapToAlignment="center"
            contentContainerStyle={{
              paddingTop: height * 0.225,
              paddingBottom: 0,
            }}
            data={[
              '',
              ...filteredData,
              ...(tabTitle === 'Visible on profile'
                ? ['']
                : hasNextPage
                ? []
                : ['']),
            ]}
            keyExtractor={(item, index) => {
              if (item?.id) return item.id.toString();
              if (index === 0) return 'header-placeholder';
              if (index === filteredData.length + 1)
                return 'footer-placeholder';
              return `fallback-${index}`;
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

              setActiveIndex(closestIndex);
              if (closestIndex >= filteredData.length - 3 && hasNextPage) {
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
                  if (
                    activeIndex !== 0 &&
                    activeIndex != filteredData.length + 1
                  ) {
                    AnalyticsManager.logEvent({
                      eventType: EventEnum.MemeInsightCard,
                      eventName: 'Share outside card',
                      properties: {
                        promptId: filteredData[activeIndex - 1].promptId,
                      },
                    });
                    onTapShareWithFriends(filteredData[activeIndex - 1]);
                  }
                }}
              />
            </Animated.View>
          ) : null}
        </View>
      </Show>
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showAddInsightModal}
      >
        <AddInsightInProfileModal
          gradient={insightForAddProfile?.gradient ?? ['', '']}
          graphic={insightForAddProfile?.graphic ?? ''}
          insightText={insightForAddProfile?.insightText ?? ''}
          from={
            tabTitle === 'That’s me'
              ? 'Thats me'
              : tabTitle === 'To review'
              ? 'To review'
              : 'All'
          }
          onClose={() => setShowAddInsightModal(false)}
          onTapAdd={onPressAddInsight}
        />
      </ModalWrapper>
    </>
  );
};

export default PiFiltersList;
