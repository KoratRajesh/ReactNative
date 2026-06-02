import {
  BottomModal,
  BottomModalRef,
  EditIcon,
  IconButton,
  PlusIcon,
  RearrangeIcon,
  Show,
  StyledText,
} from '@components';
import { Dimensions, Platform, Pressable, View } from 'react-native';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { FieldRef } from '../types';
import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import styles from './styles';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  useOracleCuratedForYouQuery,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import {
  MyPersonalityInsightCard,
  SwipeMemesToRevealView,
} from '@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { AnalyticsManager, EventEnum } from '@managers';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const PersonalityInsightsField = forwardRef<FieldRef, Props>(
  ({ onTapAddNewInsite, onTapreorder, isForViewMyProfile = false }, ref) => {
    const flatListRef = useRef<FlatList>(null);

    const lottieRef = useRef<AnimatedLottieView>(null);
    const openSheet = () => {};
    useImperativeHandle(ref, () => ({ onAddField: openSheet }));
    const { data: insightsData = [] } = useFetchMyProfileMemeInsightsQuery({
      select: (data) => data.insights ?? [],
    });
    const { data: insights } = usePaginatedMemeInsightsQuery({
      insights_type: 'ALL',
      enabled: true,
    });
    const { data: notReactedData } = usePaginatedMemeInsightsQuery({
      insights_type: 'NOT_REACTED',
      enabled: true,
    });
    const { data: relatableData } = usePaginatedMemeInsightsQuery({
      insights_type: 'RELATABLE',
      enabled: true,
    });
    const allRelatable = useMemo(
      () =>
        relatableData?.pages?.flatMap((page) => page.insights.relatable) ?? [],
      [relatableData]
    );
    const allNotReacted = useMemo(
      () =>
        notReactedData?.pages?.flatMap((page) => page.insights.notReacted) ??
        [],
      [notReactedData]
    );
    const filteredPending = allNotReacted.filter(
      (item) => item.status !== 'NOT_RELATABLE'
    );
    const { data: curatedForYou } = useOracleCuratedForYouQuery({});
    const matchmakerInsight = curatedForYou?.matchmakerInsight;
    const isMatchmakerInsightAdded = useMemo(
      () =>
        matchmakerInsight
          ? insightsData.some((insight) => insight.id === matchmakerInsight.id)
          : false,
      [insightsData, matchmakerInsight]
    );

    const isShowAddButton =
      insightsData.length < 10 &&
      (allRelatable.length > insightsData.length ||
        filteredPending.length > 0 ||
        (!!matchmakerInsight && !isMatchmakerInsightAdded));
    const menuSheetRef = useRef<BottomModalRef>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const viewabilityConfig = useRef({
      minimumViewTime: 100,
      itemVisiblePercentThreshold: 70,
    }).current;

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
      if (viewableItems.length > 0) {
        setCurrentIndex(viewableItems[0].index);
      }
    }, []);

    const onPressItem = useCallback((item: number, index: number) => {
      console.log(item, index);
    }, []);

    const [currentInsight, setCurrentInsight] = useState<MemeInsight>();
    const { mutateAsync: reorderInsights } = useInsightAddtToProfileMutation({
      onSuccess: () => {
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: Math.max(0, currentIndex - 1),
            animated: true,
          });
        }, 50);
      },
    });

    const onTapDelete = () => {
      menuSheetRef.current?.dismiss();
      if (!currentInsight) return;
      const filteredInsights = insightsData.filter(
        (insight) => insight.id !== currentInsight.id
      );
      reorderInsights({ myInsights: filteredInsights });
    };

    const lastPage = insights?.pages?.length
      ? insights.pages[insights.pages.length - 1]
      : undefined;
    const firstInsightGenerated =
      (lastPage?.firstInsightGenerated ?? false) || !!matchmakerInsight;

    const onTapSwipeMemesToReveal = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Insight card locked',
      });
    };

    const onTapRearrange = () => {
      menuSheetRef.current?.dismiss();
      if (onTapreorder) onTapreorder();
    };

    const renderItem = ({ item, index }) => {
      const onTapEditButton = () => {
        setCurrentInsight(item);
        menuSheetRef.current?.present();
      };
      return (
        <View>
          <Pressable
            key={item.externalId}
            style={styles.tileWrapper}
            onPress={() => onPressItem(item, index)}
          >
            <View
              style={[
                styles.tile,
                {
                  width: itemWidth,
                },
              ]}
            >
              <MyPersonalityInsightCard insight={item} />
            </View>
          </Pressable>
          <Show when={!isForViewMyProfile}>
            <View style={styles.editIconWrap}>
              <IconButton
                showShadow
                colorScheme="blue"
                size="md"
                icon={
                  <EditIcon
                    color={colors.common.white}
                    size={dimensions[2.5]}
                  />
                }
                onPress={onTapEditButton}
              />
            </View>
          </Show>
        </View>
      );
    };
    if (!firstInsightGenerated) return null;

    return (
      <View style={styles.wrapper}>
        <Show when={!isForViewMyProfile}>
          <View style={styles.headerWrapper}>
            <View style={styles.infoWrapper}>
              <StyledText style={styles.headingInfo} variant="h3">
                My personality
              </StyledText>
              <Show when={insightsData.length > 0}>
                <StyledText style={styles.headingInfo} variant="b2-m">
                  {`Added ${insightsData.length}/10`}
                </StyledText>
              </Show>
            </View>
            <StyledText style={styles.subtitleText} variant="b2-m">
              {firstInsightGenerated
                ? `Show a glimpse of your personality on your profile`
                : `Your personality is getting built by AI`}
            </StyledText>
          </View>
        </Show>
        <Show
          when={insightsData.length > 0}
          fallback={
            firstInsightGenerated ? (
              <View>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-personality-insights/empty_insights.webp')}
                  style={styles.emptyInsight}
                />
                <Pressable
                  style={styles.emptyInsightBg}
                  onPress={onTapAddNewInsite}
                >
                  <FastImage
                    resizeMode="cover"
                    source={require('@images/meme-personality-insights/empty_insights_BG.webp')}
                    style={styles.emptyInsightBgImg}
                  />
                  <AnimatedLottieView
                    ref={lottieRef}
                    autoPlay
                    loop
                    cacheComposition={false}
                    source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
                    speed={1}
                    style={styles.piLottie}
                  />
                  <View style={styles.addPersonalityWrap}>
                    <View style={styles.plusIcon}>
                      <IconButton
                        showShadow
                        colorScheme="white"
                        icon={
                          <PlusIcon
                            color={colors.primary.yaleBlue}
                            size={dimensions[3]}
                            strokeWidth={2}
                          />
                        }
                        onPress={onTapAddNewInsite}
                      />
                    </View>
                    <StyledText style={styles.addPersonality} variant="b2-m">
                      Add schmooze personality to my profile
                    </StyledText>
                  </View>
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={onTapSwipeMemesToReveal}>
                <SwipeMemesToRevealView />
              </Pressable>
            )
          }
        >
          <View
            style={[
              styles.contentWrapper,
              {
                backgroundColor: isForViewMyProfile
                  ? colors.greenShades.matchRecCard
                  : colors.primary.blueShadesBlue_10,
              },
            ]}
          >
            <Show
              when={!isForViewMyProfile}
              fallback={
                <StyledText style={styles.headingText} variant="h3">
                  My personality
                </StyledText>
              }
            >
              <View style={styles.header}>
                <Show when={insightsData.length > 1}>
                  <Pressable style={styles.headerButton} onPress={onTapreorder}>
                    <RearrangeIcon color={colors.primary.yaleBlue} />
                    <StyledText style={styles.title} variant="b2-m">
                      Reorder
                    </StyledText>
                  </Pressable>
                </Show>
                <Show when={isShowAddButton}>
                  <Pressable
                    style={styles.headerButton}
                    onPress={onTapAddNewInsite}
                  >
                    <PlusIcon color={colors.primary.yaleBlue} />
                    <StyledText style={styles.title} variant="b2-m">
                      Add
                    </StyledText>
                  </Pressable>
                </Show>
              </View>
            </Show>
            <FlatList
              ref={flatListRef}
              disableIntervalMomentum
              horizontal
              pagingEnabled
              bounces={false}
              contentContainerStyle={styles.contentContainerStyle}
              data={insightsData}
              decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
              renderItem={renderItem}
              scrollEnabled={insightsData.length > 1}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              snapToInterval={itemWidth + gutter}
              viewabilityConfig={viewabilityConfig}
              onViewableItemsChanged={onViewableItemsChanged}
            />
          </View>
        </Show>
        <BottomModal ref={menuSheetRef}>
          <View
            style={[
              styles.menu,
              {
                paddingBottom: dimensions[insightsData.length > 1 ? 3 : 1],
                paddingTop: dimensions[insightsData.length > 1 ? 2 : 1],
              },
            ]}
          >
            <Show when={insightsData.length > 1}>
              <>
                <Pressable style={styles.menuOption} onPress={onTapRearrange}>
                  <StyledText style={styles.optionText} variant="b1-m">
                    Rearrange
                  </StyledText>
                </Pressable>

                <View style={styles.divider} />
              </>
            </Show>
            <Pressable style={styles.menuOption} onPress={onTapDelete}>
              <StyledText style={styles.deleteOptionText} variant="b1-m">
                Remove this insight
              </StyledText>
            </Pressable>
          </View>
        </BottomModal>
      </View>
    );
  }
);

export default PersonalityInsightsField;
