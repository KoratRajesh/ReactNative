import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  Animated,
  FlatList,
  Modal,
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
  useFetchMyProfileMemeInsightsQuery,
  useInsightShareUrlMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { LoaderModal } from '../../../Home/components';
import LottieView from 'lottie-react-native';
import PersonalityInsightsShareSheet from '../../components/PersonalityInsightsShareSheet';
import { Props } from './types';
import Toast from 'react-native-toast-message';
import styles from './styles';
import { uploadImageToS3 } from '@api';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { InsightFilter } from '../../components/PiFiltersList/types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const PersonalityInsightsHome = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = useMemo(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );

  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const { data: notReactedData } = usePaginatedMemeInsightsQuery({
    insights_type: 'NOT_REACTED',
    enabled: false,
  });
  const { data: relatableData } = usePaginatedMemeInsightsQuery({
    insights_type: 'RELATABLE',
    enabled: false,
  });
  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
    enabled: false,
  });

  const allRelatable = useMemo(
    () =>
      relatableData?.pages?.flatMap((page) => page.insights.relatable) ?? [],
    [relatableData]
  );
  const allNotReacted = useMemo(
    () =>
      notReactedData?.pages?.flatMap((page) => page.insights.notReacted) ?? [],
    [notReactedData]
  );

  const [selectedFilter, setSelectedFilter] = useState<
    InsightFilter | undefined
  >(undefined);
  const filterOptionList = useMemo(() => {
    return ['All', 'Filter'];
  }, []);

  const filterList = useMemo(() => {
    const list: InsightFilter[] = ['All'];
    if (!data) return list;
    const notReviewed = allNotReacted.length > 0;
    const relatable = allRelatable.length > 0;
    if (notReviewed) {
      list.push('To review');
    }
    if (relatable) {
      list.push(`That’s me`);
    }
    list.push('Visible on profile');
    return list;
  }, [allNotReacted.length, allRelatable.length, data]);

  const [tabIndex, setTabIndex] = useState(0);
  const tabListRef = useRef<FlatList>(null);

  const { mutate: shareUrlMutate } = useInsightShareUrlMutation({});

  const [loading, setLoading] = useState(false);

  const loaderRef = useRef<LottieView>(null);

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
    () => (data?.pages?.length ? data.pages[data.pages.length - 1] : undefined),
    [data?.pages]
  );
  const showEmptyState = useMemo(
    () => !(lastPage?.firstInsightGenerated ?? false),
    [lastPage?.firstInsightGenerated]
  );

  const scrollToTab = useCallback((index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  }, []);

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
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemeInsightCard,
          eventName: 'Selected tab',
          properties: {
            filter: filterList[index],
          },
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setTabIndex(index);
        scrollToTab(index);
      }
    },
    [filterList, scrollToTab, tabIndex]
  );

  const renderHeaderList = useCallback(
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
  );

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

  useEffect(() => {
    const section = route.params?.section;
    if (!changeTabRef.current && section && filterList.includes(section)) {
      const index = filterList.indexOf(route.params?.section);
      if (index !== -1) {
        setTimeout(() => {
          setTabIndex(index);
        }, 300);
        changeTabRef.current = true;
      }
    }
  }, [filterList, route.params?.section]);

  useEffect(() => {
    setTimeout(() => {
      primitiveStorage.set(MetaInfoStorageKeys.InsightOpened, true);
    }, 5000);
  }, []);

  useEffect(() => {
    if (route.params?.forAddInsight && !changeTabRef.current) {
      if (allRelatable.length > myInsights.length) {
        setTimeout(() => {
          setTabIndex(allNotReacted.length > 0 ? 2 : 1);
        }, 300);
      } else if (allNotReacted.length > 0) {
        setTimeout(() => {
          setTabIndex(1);
        }, 300);
      } else {
        setTabIndex(0);
      }
      changeTabRef.current = true;
    }
  }, [
    allNotReacted.length,
    allRelatable.length,
    myInsights.length,
    route.params?.forAddInsight,
  ]);

  const onTapAddPi = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightCard,
      eventName: 'Add to profile',
    });
    if (allRelatable.length > myInsights.length) {
      setTimeout(() => {
        setTabIndex(allNotReacted.length > 0 ? 2 : 1);
      }, 300);
    } else if (allNotReacted.length > 0) {
      setTimeout(() => {
        setTabIndex(1);
      }, 300);
    } else {
      setTabIndex(0);
    }
  }, [allNotReacted.length, allRelatable.length, myInsights.length]);

  const onSubmitFeedback = useCallback(() => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted! Thanks for helping us understand.`,
    });
  }, []);
  const onSelectOption = useCallback(
    (option: InsightFilter) => {
      console.log('===>>', option);
      piFilterSheetRef.current?.dismiss();
      setSelectedFilter(option);
      const filterIndex = filterOptionList.indexOf('Filter');
      if (filterIndex !== -1) {
        setTabIndex(filterIndex);
      }
    },
    [filterOptionList]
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
    loaderRef.current?.play();
    await new Promise((resolve) => setTimeout(resolve, 2000));

    captureRef(shareInsightRef, {
      format: 'png',
      quality: 1,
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
      }
    );
  }, [shareUrlMutate]);

  const onTapShareWithFriends = useCallback(
    (insight: MemeInsight) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      console.log('insight selected', insight);
      setSelectedInsight(insight);
      insightDataRef.current = insight;
      setTimeout(() => {
        onPressShareInsight();
      }, 1000);
      // navigation.goBack();
    },
    [onPressShareInsight]
  );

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
              <Animated.FlatList
                ref={tabListRef}
                horizontal
                contentContainerStyle={styles.pagerheader}
                data={filterOptionList}
                keyExtractor={(index) => `${index}`}
                renderItem={renderHeaderList}
                showsHorizontalScrollIndicator={false}
              />
            </Show>
          </View>
        </View>
        <Show
          fallback={<EmptyPersonalityInsightsView />}
          when={!showEmptyState}
        >
          <PiFiltersList
            tabTitle={filterList[tabIndex]}
            selectedFilter={
              tabIndex === filterOptionList.indexOf('Filter')
                ? selectedFilter
                : undefined
            }
            onPressInfo={quesionButtonHandler}
            onPressSeePreview={onPressSeePreview}
            onTapAddMoreInsight={openAllInsightsScreenOpenModal}
            onTapAddPi={onTapAddPi}
            onTapShareFeedback={onTapShareFeedback}
            onTapShareWithFriends={onTapShareWithFriends}
          />
          {/* <TabView
            lazy
            swipeEnabled
            navigationState={{ index: tabIndex, routes: filterList }}
            renderLazyPlaceholder={renderLazyPlaceholder}
            renderScene={renderScene}
            renderTabBar={() => null}
            style={styles.pagerView}
            onIndexChange={onTabIndexChange}
          /> */}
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
        <LoaderModal ref={loaderRef} />
      </Modal>
    </ScreenFrame>
  );
};

export default PersonalityInsightsHome;
