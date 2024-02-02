import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Show, StyledText } from '@components';
import {
  View,
  Dimensions,
  Animated,
  FlatList,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { TabView, TabBar } from 'react-native-tab-view';

import NewMemeItem from '../NewMemeItem';
import { Props, TabSceneProps } from './types';
import styles from './styles';
import {
  useFetchMemesQuery,
  useFetchUgcProfile,
  useRefreshByUser,
  useFetchInitData,
} from '@hooks';
import { NewUgcMeme, ProfileUgcMeme, MemeverseUgcMeme } from '@types';
import { colors } from '@foundation';
import MemeListFallback from '../MemeListFallback';
import { AnalyticsManager, EventEnum } from '@managers';

const windowHeight = Dimensions.get('window').height;
const overAllMargin = 4;
const tabBarHeight = 50;

const routes = [
  { key: 'profile', title: 'My profile' },
  { key: 'memeverse', title: 'Memeverse' },
];
const TabScene = ({
  numCols,
  data,
  renderItem,
  onGetRef,
  scrollY,
  onScrollEndDrag,
  onMomentumScrollEnd,
  onMomentumScrollBegin,
  headerHeight,
  tabBarHeight,
  emptyFallback,
  tabIndex,
}: TabSceneProps) => {
  const { refetch: refetchOfficerData } = useFetchUgcProfile({});
  const { refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFetchMemesQuery({ publishSection: tabIndex + 1 });

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={{ padding: 16 }}>
        {isFetchingNextPage ? (
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.loader}
          />
        ) : null}
      </View>
    );
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
    }
  );
  const refetchData = async () => {
    refetch();
    refetchOfficerData();
  };
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetchData);

  return (
    <Show fallback={emptyFallback} when={data.length > 0}>
      <Animated.FlatList
        ref={onGetRef}
        scrollToOverflowEnabled
        ListFooterComponent={renderFooter}
        ListHeaderComponent={() => <View style={{ height: overAllMargin }} />}
        bounces={false}
        data={data}
        keyExtractor={(_, index) => index.toString()}
        numColumns={numCols}
        renderItem={renderItem}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          minHeight: windowHeight - tabBarHeight,
          paddingHorizontal: overAllMargin,
          paddingTop: headerHeight + tabBarHeight,
          paddingBottom: 32,
        }}
        refreshControl={
          <RefreshControl
            progressViewOffset={headerHeight + tabBarHeight}
            refreshing={isRefetchingByUser}
            onRefresh={refetchByUser}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        onMomentumScrollBegin={onMomentumScrollBegin}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScroll={handleScroll}
        onScrollEndDrag={onScrollEndDrag}
      />
    </Show>
  );
};

const CollapsibleTabView = ({
  header,
  onPressItem,
  setTabIndex,
  tabIndex,
  selectedMemes,
  isFirstUpload,
}: Props) => {
  const { data: allUgcRelatedConfigs } = useFetchInitData({
    select: (data) => data.allUgcRelatedConfigs,
  });
  const { data: memesData } = useFetchMemesQuery({
    publishSection: 1,
  });
  const profileMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.items as ProfileUgcMeme[]);
  }, [memesData]);

  const { data: memeverseData } = useFetchMemesQuery({
    publishSection: 2,
  });
  const memeverseMemes = useMemo(() => {
    if (!memeverseData) return [];
    return memeverseData.pages.flatMap(
      (page) => page.items as MemeverseUgcMeme[]
    );
  }, [memeverseData]);

  const [headerHeight, setHeaderHeight] = useState<number>(175);

  const HeaderHeight = headerHeight ?? 0;

  const scrollY = useRef(new Animated.Value(0)).current;
  const listRefArr = useRef<{ key: string; value: FlatList | null }[]>([]);

  const listOffset = useRef<{ [key: string]: number }>({});
  const isListGliding = useRef(false);

  useEffect(() => {
    scrollY.addListener(({ value }) => {
      const curRoute = routes[tabIndex].key;
      listOffset.current[curRoute] = value;
    });
    return () => {
      scrollY.removeAllListeners();
    };
  }, [scrollY, tabIndex]);

  const syncScrollOffset = () => {
    const curRouteKey = routes[tabIndex].key;
    const scrollValue = scrollY._value;

    listRefArr.current.forEach((item) => {
      const isCurrentRoute = item.key === curRouteKey;
      const isScrollBelowHeader = scrollValue >= HeaderHeight;

      if (!isCurrentRoute) {
        const targetOffset = isScrollBelowHeader ? HeaderHeight : scrollValue;

        if (item.value) {
          item.value.scrollToOffset({
            offset: targetOffset,
            animated: false,
          });

          listOffset.current[item.key] = targetOffset;
        }
      }
    });
  };

  const onMomentumScrollBegin = () => {
    isListGliding.current = true;
  };

  const onMomentumScrollEnd = () => {
    isListGliding.current = false;
    syncScrollOffset();
  };

  const onScrollEndDrag = () => {
    syncScrollOffset();
  };

  const renderHeader = () => {
    const y = scrollY.interpolate({
      inputRange: [0, HeaderHeight],
      outputRange: [0, -HeaderHeight],
      extrapolateRight: 'clamp',
    });
    return (
      <Animated.View
        style={[styles.header, { transform: [{ translateY: y }] }]}
        onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
      >
        <LinearGradient colors={['#C8E5F9', '#BFE1F8']}>
          {header}
        </LinearGradient>
      </Animated.View>
    );
  };

  const renderLabel = ({ route }) => {
    return (
      <>
        <View style={styles.labelWrapper}>
          <StyledText
            style={{
              color:
                routes[tabIndex].key === route.key
                  ? colors.blueTypo
                  : colors.black,
            }}
          >
            {route.title}
          </StyledText>
          <Show
            when={
              route.key === 'profile' &&
              (allUgcRelatedConfigs?.showNewBubbleOnProfileSection ?? false)
            }
          >
            <View style={styles.newLabel}>
              <StyledText style={{ color: colors.white }} variant="c2-m">
                NEW
              </StyledText>
            </View>
          </Show>
        </View>
        <Show when={route.key === 'memeverse'}>
          <View style={[styles.divider, styles.dividerAbsolute]} />
        </Show>
      </>
    );
  };

  const renderScene = ({
    route,
  }: {
    route: { key: string; title: string };
  }) => {
    // const focused = route.key === routes[tabIndex].key;
    const renderItem = ({
      item,
      index,
    }: {
      item: NewUgcMeme;
      index: number;
    }) => {
      const isSelectable = !!selectedMemes;
      const isSelected = selectedMemes?.has(item.ugcMemeId);
      return (
        <NewMemeItem
          index={index}
          isFirstUpload={isFirstUpload}
          isSelectable={isSelectable}
          isSelected={isSelected}
          item={item}
          onPress={onPressItem}
        />
      );
    };
    let renderedData: NewUgcMeme[] = [];
    let emptyText = '';
    switch (route.key) {
      case 'profile':
        renderedData = profileMemes;
        emptyText = 'Show off your sense of humor to your matches';
        break;
      case 'memeverse':
        renderedData = memeverseMemes;
        emptyText = 'Upload memes help others match based on your memes';
        break;
      default:
        break;
    }
    return (
      <TabScene
        data={renderedData}
        emptyFallback={<MemeListFallback text={emptyText} />}
        headerHeight={headerHeight ?? 0}
        numCols={2}
        renderItem={renderItem}
        scrollY={scrollY}
        tabBarHeight={tabBarHeight ?? 0}
        tabIndex={tabIndex}
        onMomentumScrollBegin={onMomentumScrollBegin}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScrollEndDrag={onScrollEndDrag}
        onGetRef={(ref) => {
          if (ref) {
            const found = listRefArr.current.find((e) => e.key === route.key);
            if (!found) {
              listRefArr.current.push({
                key: route.key,
                value: ref,
              });
            }
          }
        }}
      />
    );
  };

  const renderTabBar = (props) => {
    const shouldTranslateY = !!header;
    const y = scrollY.interpolate({
      inputRange: [0, HeaderHeight],
      outputRange: [HeaderHeight, 0],
      extrapolateRight: 'clamp',
    });
    const translateY = shouldTranslateY ? y : 0;
    return (
      <Animated.View
        style={[styles.tabbarWrapper, { transform: [{ translateY }] }]}
      >
        <TabBar
          {...props}
          indicatorStyle={styles.indicator}
          renderLabel={renderLabel}
          style={styles.tab}
          onTabPress={({ preventDefault }) => {
            if (isListGliding.current) {
              preventDefault();
            }
          }}
        />
      </Animated.View>
    );
  };

  const renderTabView = () => {
    return (
      <TabView
        navigationState={{ index: tabIndex, routes }}
        renderScene={renderScene}
        renderTabBar={renderTabBar}
        initialLayout={{
          height: 0,
          width: Dimensions.get('window').width,
        }}
        onIndexChange={(index) => {
          setTabIndex(index);
          AnalyticsManager.logEvent({
            eventType: EventEnum.UGCMyMemeScreen,
            eventName: 'Edit handle',
            properties: {
              section: routes[index]['key'],
            },
          });
        }}
      />
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {renderTabView()}
      {renderHeader()}
    </View>
  );
};

export default CollapsibleTabView;
