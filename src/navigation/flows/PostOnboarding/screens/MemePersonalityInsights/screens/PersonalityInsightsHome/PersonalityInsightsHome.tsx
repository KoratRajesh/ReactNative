import * as Haptics from 'expo-haptics';
import AnimatedLottieView from 'lottie-react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  Modal,
  Platform,
  Pressable,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  FaqIcon,
  FilterIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import {
  EmptyPersonalityInsightsView,
  PIAccuracyFeedbackSheet,
  PIFilterOptionSheet,
  PersonalityInsightsMainCard,
  PiFiltersList,
  WhatIsItBottomSheet,
} from '../../components';
import {
  getInsightsType,
  InsightFilter,
} from '../../components/PiFiltersList/types';
import {
  useInsightShareUrlMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
// import { LoaderModal } from '../../../Home/components';
// import LottieView from 'lottie-react-native';
import PersonalityInsightsShareSheet from '../../components/PersonalityInsightsShareSheet';
import { Props } from './types';
import Toast from 'react-native-toast-message';
import styles from './styles';
import { uploadImageToS3 } from '@api';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const PersonalityInsightsHome = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = useMemo(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );

  const [selectedFilter, setSelectedFilter] = useState<
    InsightFilter | undefined
  >(undefined);

  const fromMatchmaker = route.params?.fromMatchmaker;
  const insightsType = useMemo(
    () => getInsightsType(selectedFilter ?? 'All') ?? 'ALL',
    [selectedFilter]
  );

  const allInsightsQuery = usePaginatedMemeInsightsQuery({
    insights_type: insightsType,
    enabled: true,
    fromMatchmaker,
  });

  const { data: allInsights, isLoading } = allInsightsQuery;
  const filterOptionList = useMemo(() => {
    return ['All', 'Filter'];
  }, []);

  const [tabIndex, setTabIndex] = useState(0);
  const tabListRef = useRef<FlatList>(null);

  const { mutate: shareUrlMutate } = useInsightShareUrlMutation({});

  const [loading, setLoading] = useState(false);

  // const loaderRef = useRef<LottieView>(null);

  const whatIsItSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);
  const piFilterSheetRef = useRef<BottomSheetRef>(null);
  const shareBottomSheetRef = useRef<BottomSheetRef>(null);
  const [shareImageUrl, setShareImageUrl] = useState('');

  const [selectedInsight, setSelectedInsight] = useState<MemeInsight>();

  const insightDataRef = useRef<MemeInsight>(undefined);

  const shareInsightRef = useRef<ViewShot>(null);

  const timestamp = useMemo(
    () => new Date().toISOString().replace(/[:.-]/g, ''),
    []
  );

  const changeTabRef = useRef(false);

  const lastPage = useMemo(
    () =>
      allInsights?.pages?.length
        ? allInsights.pages[allInsights.pages.length - 1]
        : undefined,
    [allInsights?.pages]
  );

  const remainingSwipeCount = useMemo(() => {
    return lastPage?.remainingSwipeCount ?? 0;
  }, [lastPage?.remainingSwipeCount]);

  const totalInsightsCount = useMemo(
    () =>
      allInsights?.pages?.reduce(
        (acc, page) => acc + (page.insights?.all?.length ?? 0),
        0
      ) ?? 0,
    [allInsights?.pages]
  );
  const showEmptyState = useMemo(() => {
    if (isLoading) return false;
    const hasAnyInsightGenerated = allInsights?.pages?.some(
      (page) => page.firstInsightGenerated
    );
    // If we've ever generated an insight, we aren't in empty state/FTUE
    if (hasAnyInsightGenerated) return false;
    return totalInsightsCount === 0 && insightsType === 'ALL';
  }, [isLoading, allInsights?.pages, totalInsightsCount, insightsType]);

  const scrollToTab = useCallback((index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  }, []);

  const commonMixpanelProperties = useMemo(
    () => ({
      source: route.params.source ?? 'Top Nav',
      no_of_insights: totalInsightsCount,
      is_empty_state: showEmptyState ? 'yes' : 'no',
      remaining_swipe_count: lastPage?.remainingSwipeCount ?? 0,
      first_insight_generated:
        lastPage?.firstInsightGenerated ?? false ? 'yes' : 'no',
    }),
    [
      lastPage?.firstInsightGenerated,
      lastPage?.remainingSwipeCount,
      route.params.source,
      showEmptyState,
      totalInsightsCount,
    ]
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

  const onTabPress = useCallback(
    (item: string, index: number) => {
      if (item === 'Filter') {
        piFilterSheetRef.current?.present();
        return;
      }
      if (item === 'All') {
        setSelectedFilter(undefined);
      }
      if (tabIndex !== index) {
        logEvent(EventEnum.MemeInsightCard, 'Selected tab', {
          filter: filterOptionList[index],
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setTabIndex(index);
        scrollToTab(index);
      }
    },
    [filterOptionList, logEvent, scrollToTab, tabIndex]
  );

  /*const renderHeaderList = useCallback(
    ({ item, index }) => {
      const isFilterSelected = item === 'Filter' && selectedFilter;
      return (
        <TouchableOpacity
          key={index}
          style={[
            styles.chip,
            (tabIndex === index || isFilterSelected) && styles.selectedChip,
          ]}
          onPress={() => onTabPress(item, index)}
        >
          {item === 'Filter' && (
            <FilterIcon
              size={12}
              color={
                tabIndex === index
                  ? colors.background.tidalGreen
                  : colors.typography.tDisabled
              }
            />
          )}
          <StyledText
            variant={tabIndex === index ? 'b2-m' : 'b2'}
            style={[
              styles.chipText,
              (tabIndex === index || isFilterSelected) &&
                styles.selectedChipText,
            ]}
          >
            {item === 'Filter' ? selectedFilter ?? item : item}
          </StyledText>
        </TouchableOpacity>
      );
    },
    [onTabPress, selectedFilter, tabIndex]
  );*/

  const closeButtonHandler = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const openAllInsightsScreenOpenModal = useCallback(() => {
    navigation.navigate('MemePersonalityInsights', {
      screen: 'AllPersonalityInsightsCards',
      params: {
        openLimitModal: true,
      },
    });
  }, [navigation]);

  const quesionButtonHandler = useCallback(() => {
    whatIsItSheetRef.current?.present();
  }, []);

  const onPressSeePreview = useCallback(() => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        scrollToSection: 'insights',
      },
    });
  }, [navigation]);

  const onTapShareFeedback = useCallback(() => {
    piAccuracyFeedbackSheetRef.current?.present();
  }, []);

  const setFilterOption = useCallback(
    (section: InsightFilter) => {
      setSelectedFilter(section);
      const filterIndex = filterOptionList.indexOf('Filter');
      if (filterIndex !== -1) {
        setTabIndex(filterIndex);
      }
    },
    [filterOptionList, setSelectedFilter]
  );

  useEffect(() => {
    const section = route.params?.section;
    if (!changeTabRef.current && section && section !== 'All') {
      setFilterOption(section);
      changeTabRef.current = true;
    }
  }, [route.params?.section, setFilterOption]);

  useEffect(() => {
    setTimeout(() => {
      primitiveStorage.set(MetaInfoStorageKeys.InsightOpened, true);
    }, 5000);
  }, []);

  const onTapAddPi = useCallback(() => {
    logEvent(EventEnum.MemeInsightCard, 'Add to profile');
    setFilterOption('To review');
  }, [logEvent, setFilterOption]);

  const onSubmitFeedback = useCallback(() => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted! Thanks for helping us understand.`,
    });
  }, []);

  const onSelectOption = useCallback(
    (option: InsightFilter) => {
      piFilterSheetRef.current?.dismiss();
      setFilterOption(option);
    },
    [setFilterOption]
  );

  /*const renderLazyPlaceholder = () => {
    return (
      <View style={{ paddingTop: 80 }}>
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/insight_skelton.webp')}
          style={{ height: '100%', width: '100%' }}
        />
      </View>
    );
  };

  const onTabIndexChange = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTabIndex(index);
  };*/

  const onPressShareInsight = useCallback(async () => {
    if (insightDataRef.current?.shareUrl) {
      setShareImageUrl(insightDataRef.current?.shareUrl);
      shareBottomSheetRef.current?.present();
      return;
    }
    setLoading(true);
    // loaderRef.current?.play();
    await new Promise((resolve) => setTimeout(resolve, 2000));

    captureRef(shareInsightRef, {
      format: 'png',
      quality: 0.8,
      result: 'tmpfile',
      ...(Platform.OS === 'android' && { pixelRatio: 2 }),
    }).then(
      async (uri) => {
        console.log('Image saved to:', uri);
        const formattedUri = `file://${uri}`;
        setShareImageUrl(formattedUri);
        const response = await uploadImageToS3({
          filePath: uri,
          type: 'SCHMOOZE_INSIGHTS',
          // mime: 'png',
        });
        shareUrlMutate({
          insightId: insightDataRef.current?.id,
          shareUrl: response?.url ?? '',
        });

        setShareImageUrl(response?.url ?? '');
        if (insightDataRef.current)
          insightDataRef.current = {
            ...insightDataRef.current,
            shareUrl: response?.url ?? '',
          };
        setSelectedInsight((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            shareUrl: response?.url ?? '',
          };
        });
        setLoading(false);
        shareBottomSheetRef.current?.present();
        // Share.open({
        //   url: formattedUri,
        // })
        //   .then((res) => {
        //     console.log('Share successful:', res);
        //   })
        //   .catch((error) => {
        //     console.error('Share failed:', error);
        //   });
      },
      (error) => {
        console.error('Snapshot failed:', error);
        setLoading(false);
      }
    );
  }, [shareUrlMutate]);

  const onTapShareWithFriends = useCallback(
    (insight: MemeInsight) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // console.log('insight selected', insight);
      setSelectedInsight(insight);
      insightDataRef.current = insight;
      setTimeout(() => {
        onPressShareInsight();
      }, 1000);
      // navigation.goBack();
    },
    [onPressShareInsight]
  );

  const screenOpenEventRef = useRef(false);
  useEffect(() => {
    if (screenOpenEventRef.current || isLoading) return;
    logEvent(EventEnum.InsightsScreen, 'Appeared');
    screenOpenEventRef.current = true;
  }, [logEvent, isLoading]);

  // const onPageChange = (position: number) => {
  //   if (selectedTab !== position) {
  //     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //     setSelectedTab(position);
  //     scrollToTab(position);
  //   }
  // };
  /*const renderScene = ({ route }) => {
    return (
      <PiFiltersList
        tabTitle={route}
        onPressInfo={quesionButtonHandler}
        onPressSeePreview={onPressSeePreview}
        onTapAddMoreInsight={openAllInsightsScreenOpenModal}
        onTapAddPi={onTapAddPi}
        onTapShareFeedback={onTapShareFeedback}
        onTapShareWithFriends={onTapShareWithFriends}
      />
    );
  };*/

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.headerWrap}>
          <View
            style={[
              showEmptyState ? styles.emptyHeaderButtons : {},
              styles.menuWrapper,
              wrapperStyle,
            ]}
          >
            <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
              <CrossIcon color={colors.background.white} size={dimensions[5]} />
            </Pressable>
            <Show
              when={!showEmptyState}
              fallback={
                <Pressable
                  style={styles.closeButton}
                  onPress={quesionButtonHandler}
                >
                  <FaqIcon size={dimensions[4]} />
                </Pressable>
              }
            >
              {/* Plain View replaces Animated.FlatList — only 2 items, no FlatList overhead */}
              <View style={styles.pagerheader}>
                {filterOptionList.map((item, index) => {
                  const isFilterSelected = item === 'Filter' && selectedFilter;
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.chip,
                        (tabIndex === index || isFilterSelected) &&
                          styles.selectedChip,
                      ]}
                      onPress={() => onTabPress(item, index)}
                    >
                      {item === 'Filter' && (
                        <FilterIcon
                          size={12}
                          color={
                            tabIndex === index
                              ? colors.background.tidalGreen
                              : colors.typography.tDisabled
                          }
                        />
                      )}
                      <StyledText
                        variant={tabIndex === index ? 'b2-m' : 'b2'}
                        style={[
                          styles.chipText,
                          (tabIndex === index || isFilterSelected) &&
                            styles.selectedChipText,
                        ]}
                      >
                        {item === 'Filter' ? selectedFilter ?? item : item}
                      </StyledText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Show>
          </View>
        </View>
        <Show
          when={!showEmptyState}
          fallback={
            <EmptyPersonalityInsightsView
              remainingSwipeCount={remainingSwipeCount}
            />
          }
        >
          <PiFiltersList
            allInsightsQuery={allInsightsQuery}
            commonMixpanelProperties={commonMixpanelProperties}
            fromMatchmaker={fromMatchmaker}
            selectedFilter={selectedFilter}
            tabTitle={selectedFilter ?? 'All'}
            targetInsightId={route.params?.targetInsightId}
            onPressInfo={quesionButtonHandler}
            onPressSeePreview={onPressSeePreview}
            onTapAddMoreInsight={openAllInsightsScreenOpenModal}
            onTapAddPi={onTapAddPi}
            onTapShareFeedback={onTapShareFeedback}
            onTapShareWithFriends={onTapShareWithFriends}
          />
        </Show>
      </View>
      <BottomSheet ref={whatIsItSheetRef}>
        <WhatIsItBottomSheet />
      </BottomSheet>
      <BottomSheet
        ref={piFilterSheetRef}
        backgroundStyle={styles.bottomsheet}
        handleIndicatorStyle={styles.sheetHandle}
      >
        <PIFilterOptionSheet onSelectOption={onSelectOption} />
      </BottomSheet>
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          isLoading={false}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
      <ViewShot
        ref={shareInsightRef}
        style={styles.shareCardWrapper}
        options={{
          format: 'png',
          quality: 1,
          fileName: `Schmooze_${timestamp}.png`,
        }}
      >
        {selectedInsight ? (
          <PersonalityInsightsMainCard
            forShareInsightUI
            insight={selectedInsight}
          />
        ) : null}
      </ViewShot>
      {/* <BottomSheet ref={shareBottomSheetRef}>
        <ShareImageSheetContent
          data={{
            insightId: insightDataRef.current?.id ?? -1,
            shareUrl: shareImageUrl,
          }}
          onContactsOpen={() => {}}
          onSearchOpen={() => {}}
          onSubmit={() => {}}
        />
      </BottomSheet> */}
      {/* <BottomSheet ref={searchMatchesBottomSheetRef}>
        <SearchMatchesBottomSheet data={{insightId:selectedInsight?.id,shareUrl:selectedInsight?.shareUrl}} />
      </BottomSheet> */}
      <PersonalityInsightsShareSheet
        ref={shareBottomSheetRef}
        data={{
          insightId: insightDataRef.current?.id ?? -1,
          shareUrl: shareImageUrl,
        }}
        onDismiss={() => {
          shareBottomSheetRef.current?.dismiss();
        }}
        onSubmit={() => {
          // shareBottomSheetRef.current?.dismiss();
        }}
      />
      <Modal transparent visible={loading}>
        <View style={styles.loaderWrapper}>
          <View style={styles.backgroundWrapper} />
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Modal>
    </ScreenFrame>
  );
};

export default PersonalityInsightsHome;
