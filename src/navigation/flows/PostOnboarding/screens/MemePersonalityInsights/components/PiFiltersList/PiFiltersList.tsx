import * as Haptics from 'expo-haptics';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  useShareInsightMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  View,
} from 'react-native';

import { MemeInsight } from '@api/v2/meme-insights/types';
import { QuestionIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { addScreenshotListener } from 'react-native-detector';
import Toast from 'react-native-toast-message';
import AddInsightInProfileModal from '../AddInsightInProfileModal';
import EmptyPiFilterListView from '../EmptyPiFilterListView';
import PersonalityInsightsMainCard from '../PersonalityInsightsMainCard';
import PiListFooterCard from '../PiListFooterCard';
import PiListHeaderCard from '../PiListHeaderCard';
import ShareWithFriendsButton from '../ShareWithFriendsButton';
import styles from './styles';
import { getInsightsType, MemoizedPiListItemProps, Props } from './types';

const { height } = Dimensions.get('window');

const PiFiltersList = memo(
  ({
    onTapShareWithFriends,
    tabTitle,
    onPressInfo,
    onTapAddPi,
    onTapAddMoreInsight,
    onPressSeePreview,
    selectedFilter,
    targetInsightId,
    fromMatchmaker,
    commonMixpanelProperties,
    allInsightsQuery,
  }: Props) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [hasScrolledToTarget, setHasScrolledToTarget] = useState(false);

    const scrollY = useRef(new Animated.Value(0)).current;
    const [showShareButton, setShowShareButton] = useState(false);
    const [cardHeights, setCardHeights] = useState<number[]>([]);
    const flatListRef = useRef<FlatList>(null);
    const autoScrollRef = useRef(true);
    const autoScrollPerformed = useRef(false);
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
    const isEmpty = useMemo(
      () =>
        (selectedFilter || tabTitle) === 'Visible on profile' &&
        myInsights.length === 0,
      [selectedFilter, tabTitle, myInsights.length]
    );

    const logEvent = useCallback(
      (
        eventType: EventEnum,
        eventName: string,
        properties?: Record<string, unknown>
      ) => {
        AnalyticsManager.logEvent({
          eventType: eventType,
          eventName: eventName,
          properties: {
            ...commonMixpanelProperties,
            ...(properties ?? {}),
          },
        });
      },
      [commonMixpanelProperties]
    );

    const effectiveTab = selectedFilter || tabTitle;
    const insightsType = useMemo(
      () => getInsightsType(effectiveTab) ?? 'ALL',
      [effectiveTab]
    );

    const {
      data: insightData,
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      refetch,
    } = allInsightsQuery;

    const type =
      insightsType === 'ALL'
        ? 'all'
        : insightsType === 'RELATABLE'
        ? 'relatable'
        : 'notReacted';
    const filteredData = useMemo(() => {
      const current = selectedFilter || tabTitle;
      if (current === 'Visible on profile') return myInsights;
      if (!insightData?.pages) return [];
      return insightData.pages.flatMap((page) => page.insights?.[type] ?? []);
    }, [insightData?.pages, myInsights, selectedFilter, tabTitle, type]);

    const loadMore = useCallback(() => {
      console.log('======> load more', hasNextPage, isFetchingNextPage);
      if (tabTitle === 'Visible on profile') return;
      if (hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    }, [hasNextPage, isFetchingNextPage, tabTitle, fetchNextPage]);

    const handleCardLayout = useCallback(
      (
        event: { nativeEvent: { layout: { height: number } } },
        index: number
      ) => {
        const { height } = event.nativeEvent.layout;
        setCardHeights((prevHeights) => {
          if (prevHeights[index] === height) return prevHeights;
          const updatedHeights = [...prevHeights];
          updatedHeights[index] = height;
          return updatedHeights;
        });
      },
      []
    );

    const activeIndexRef = useRef(activeIndex);
    const hasFooter = tabTitle === 'Visible on profile' || !hasNextPage;
    const footerIndex = hasFooter ? filteredData.length + 1 : -1;

    useEffect(() => {
      activeIndexRef.current = activeIndex;
      const isCardActive =
        activeIndexRef.current !== 0 && activeIndexRef.current !== footerIndex;

      setShowShareButton(isCardActive);
    }, [activeIndex, footerIndex]);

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
      logEvent(EventEnum.MemeInsightCard, 'Add to profile', {
        promptId: insightForAddProfile.promptId,
      });
      const updatedInsights = [...myInsights, insightForAddProfile];
      await addRemoveInsight({ myInsights: updatedInsights });
      Toast.show({
        type: 'successToast',
        text1: `Successfully added to your profile. Want to check it out?`,
      });
    }, [addRemoveInsight, insightForAddProfile, logEvent, myInsights]);

    const onTapRemove = useCallback(
      (insightID: number) => {
        logEvent(EventEnum.MemeInsightCard, 'Remove from profile');
        onTapRemoveInsite(insightID);
      },
      [logEvent, onTapRemoveInsite]
    );

    const offsets = useMemo(() => {
      let cumulativeOffset = 0;
      const result: number[] = [];
      const totalItems = filteredData.length + 2;
      for (let i = 0; i < totalItems; i++) {
        result.push(cumulativeOffset);
        cumulativeOffset += cardHeights[i] || height; //screen height as fallback
      }
      return result;
    }, [cardHeights, filteredData.length]);

    const shareBtnOpacity = useMemo(() => {
      const headerHeight = cardHeights[0] || 400;
      const footerOffset =
        footerIndex !== -1 && typeof offsets[footerIndex] === 'number'
          ? offsets[footerIndex]
          : 999999;

      // Ensure inputRange is strictly monotonically increasing
      const p1 = 0;
      const p2 = headerHeight * 0.5;
      const p3 = headerHeight * 0.9;
      const p4 = Math.max(p3 + 0.1, footerOffset - 100);
      const p5 = Math.max(p4 + 0.1, footerOffset - 10);

      return scrollY.interpolate({
        inputRange: [p1, p2, p3, p4, p5],
        outputRange: [0, 0, 1, 1, 0],
        extrapolate: 'clamp',
      });
    }, [cardHeights, footerIndex, offsets, scrollY]);

    useEffect(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      setActiveIndex(0);
      autoScrollPerformed.current = false;
      autoScrollRef.current = true;
    }, [effectiveTab]);

    useEffect(() => {
      setHasScrolledToTarget(false);
    }, [targetInsightId]);

    useEffect(() => {
      if (
        autoScrollPerformed.current ||
        !autoScrollRef.current ||
        (targetInsightId && !hasScrolledToTarget)
      )
        return;

      const timeout = setTimeout(() => {
        if (
          activeIndex === 0 &&
          autoScrollRef.current &&
          !autoScrollPerformed.current
        ) {
          const heights = cardHeights;
          setActiveIndex(1);
          flatListRef.current?.scrollToOffset({
            offset: heights[0] || 200,
            animated: true,
          });
          autoScrollPerformed.current = true;
          autoScrollRef.current = false;
        }
      }, 2000);
      return () => {
        clearTimeout(timeout);
      };
    }, [
      activeIndex,
      cardHeights,
      targetInsightId,
      effectiveTab,
      hasScrolledToTarget,
    ]);

    useEffect(() => {
      if (!targetInsightId || hasScrolledToTarget) return;
      const targetIndex = filteredData.findIndex(
        (item) => item.id === targetInsightId
      );

      if (targetIndex !== -1) {
        // Found! The real index in FlatList is targetIndex + 1 (header)
        const flatListIndex = targetIndex + 1;
        const measuredHeights = cardHeights.slice(0, flatListIndex);
        const areAllMeasured =
          measuredHeights.length === flatListIndex &&
          measuredHeights.every((h) => h > 0);
        if (areAllMeasured) {
          const targetOffset = measuredHeights.reduce((acc, h) => acc + h, 0);
          setTimeout(() => {
            flatListRef.current?.scrollToOffset({
              offset: targetOffset,
              animated: true,
            });
          }, 100);
          setHasScrolledToTarget(true);
          autoScrollPerformed.current = true;
        }
      } else {
        // Not found in current data
        if (fromMatchmaker) {
          refetch();
          setHasScrolledToTarget(true); // Stop searching after one refetch attempt
          return;
        }

        if (hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        } else if (!hasNextPage && !isFetchingNextPage) {
          // Exhausted all pages and still not found, refetch once
          refetch();
          setHasScrolledToTarget(true); // Stop searching after one refetch attempt
        }
      }
    }, [
      filteredData,
      targetInsightId,
      hasScrolledToTarget,
      hasNextPage,
      isFetchingNextPage,
      fetchNextPage,
      offsets,
      refetch,
      fromMatchmaker,
      cardHeights,
    ]);

    const updateActiveIndex = useCallback(
      (offsetY: number) => {
        let closestIndex = 0;
        let minDistance = Number.MAX_VALUE;

        offsets.forEach((offset, index) => {
          const distance = Math.abs(offset - offsetY);
          if (distance < minDistance) {
            minDistance = distance;
            closestIndex = index;
          }
        });

        if (closestIndex !== activeIndexRef.current) {
          activeIndexRef.current = closestIndex;
          setActiveIndex(closestIndex);
          Haptics.selectionAsync();
        }
        return closestIndex;
      },
      [offsets]
    );

    const renderItem = useCallback(
      ({ index, item }) => {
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
                  tabTitle={selectedFilter ?? tabTitle}
                  onPressInfo={onPressInfo}
                  onPressSeePreview={onPressSeePreview}
                />
              </View>
            ) : index !== filteredData.length + 1 ? (
              <View
                style={[
                  styles.cardsWrap,
                  index > 0 && { paddingTop: dimensions[10] },
                ]}
              >
                <MemoizedPiListItem
                  commonMixpanelProperties={commonMixpanelProperties}
                  insight={filteredData[index - 1]}
                  onTapAddInsight={onTapAddInsight}
                  onTapAddMoreInsight={onTapAddMoreInsight}
                  onTapRemove={onTapRemove}
                  onTapShareWithFriends={onTapShareWithFriends}
                />
              </View>
            ) : item === 'loading' ? (
              <ActivityIndicator color={colors.primary.yaleBlue} size="large" />
            ) : (
              <PiListFooterCard />
            )}
          </Animated.View>
        );
      },
      [
        commonMixpanelProperties,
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
        selectedFilter,
        handleCardLayout,
      ]
    );
    const titleInfoText = useMemo(() => {
      return effectiveTab === 'That’s me'
        ? 'To review insights'
        : effectiveTab === 'To review'
        ? 'Pending insights'
        : effectiveTab === 'Visible on profile'
        ? 'Profile insights'
        : 'All insights';
    }, [effectiveTab]);

    const onScrollHandler = useMemo(
      () =>
        Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
          listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
            const offsetY = event.nativeEvent.contentOffset.y;
            updateActiveIndex(offsetY);
          },
        }),
      [scrollY, updateActiveIndex]
    );

    return (
      <>
        <Show
          fallback={<EmptyPiFilterListView onTapAddPi={onTapAddPi} />}
          when={!isEmpty}
        >
          <View style={styles.wrapper}>
            <Animated.View
              style={[
                styles.headerContainer,
                {
                  opacity: scrollY.interpolate({
                    inputRange: [
                      (cardHeights[0] || height) * 0.8,
                      (cardHeights[0] || height) * 0.9,
                    ],
                    outputRange: [0, 1],
                    extrapolate: 'clamp',
                  }),
                },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <StyledText style={{ color: colors.common.white }} variant="h4">
                  {titleInfoText}
                </StyledText>
                {tabTitle === 'All' ? (
                  <Pressable style={styles.infoButton} onPress={onPressInfo}>
                    <QuestionIcon size={dimensions[3.5]} />
                  </Pressable>
                ) : null}
              </View>
            </Animated.View>
            <Animated.FlatList
              ref={flatListRef}
              disableIntervalMomentum
              pagingEnabled
              bounces={false}
              decelerationRate={'fast'}
              initialNumToRender={3}
              maxToRenderPerBatch={3}
              removeClippedSubviews={Platform.OS === 'android'}
              renderItem={renderItem}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              snapToAlignment="start"
              snapToOffsets={offsets.length > 0 ? offsets : undefined}
              windowSize={3}
              contentContainerStyle={{
                paddingTop: 0,
                paddingBottom: height - (Platform.OS === 'ios' ? 580 : 550),
              }}
              data={[
                '',
                ...filteredData,
                ...(tabTitle === 'Visible on profile'
                  ? ['']
                  : isFetchingNextPage
                  ? ['loading']
                  : hasNextPage
                  ? []
                  : ['']),
              ]}
              keyExtractor={(item, index) => {
                if (index === 0) return 'header-placeholder';
                if (item === 'loading') return 'loader-placeholder';
                if (item?.id) return item.id.toString();
                if (index === filteredData.length + 1)
                  return 'footer-placeholder';
                return `fallback-${index}`;
              }}
              onScroll={onScrollHandler}
              onMomentumScrollEnd={(event) => {
                const offsetY = event.nativeEvent.contentOffset.y;
                const closestIndex = updateActiveIndex(offsetY);

                if (closestIndex >= filteredData.length - 3 && hasNextPage) {
                  loadMore();
                }
              }}
              onScrollBeginDrag={() => {
                autoScrollRef.current = false;
              }}
            />
            {showShareButton ? (
              <Animated.View
                style={[
                  styles.shareButton,
                  { bottom: dimensions[15], opacity: shareBtnOpacity },
                ]}
              >
                <ShareWithFriendsButton
                  onTapShare={() => {
                    if (activeIndex !== 0 && activeIndex !== footerIndex) {
                      logEvent(
                        EventEnum.MemeInsightCard,
                        'Share outside card',
                        { promptId: filteredData[activeIndex - 1].promptId }
                      );
                      onTapShareWithFriends(filteredData[activeIndex - 1]);
                    }
                  }}
                />
              </Animated.View>
            ) : null}
          </View>
        </Show>
        <Modal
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
        </Modal>
      </>
    );
  }
);

const MemoizedPiListItem = memo(
  ({
    insight,
    commonMixpanelProperties,
    onTapAddMoreInsight,
    onTapRemove,
    onTapShareWithFriends,
    onTapAddInsight,
  }: MemoizedPiListItemProps) => {
    const handleRemove = useCallback(() => {
      if (insight?.id) {
        onTapRemove(insight.id);
      }
    }, [insight?.id, onTapRemove]);

    const handleThatsMeSuccess = useCallback(() => {
      if (insight) {
        onTapAddInsight(insight);
      }
    }, [insight, onTapAddInsight]);

    return (
      <PersonalityInsightsMainCard
        eventProperties={commonMixpanelProperties}
        insight={insight}
        onTapAddMore={onTapAddMoreInsight}
        onTapRemove={handleRemove}
        onTapShareButton={onTapShareWithFriends}
        onThatsMeSuccess={handleThatsMeSuccess}
      />
    );
  }
);

export default PiFiltersList;
