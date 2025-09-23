import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import { Show, StyledText } from '@components';
import {
  View,
  Dimensions,
  Animated,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { TabView, TabBar } from 'react-native-tab-view';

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

const TabScene = forwardRef(
  (
    {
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
    }: TabSceneProps,
    ref
  ) => {
    const { refetch: refetchOfficerData } = useFetchUgcProfile({});
    const { refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
      useFetchMemesQuery({ publishSection: tabIndex + 1 });
    const { refetch: refetchOtherTab } = useFetchMemesQuery({
      publishSection: tabIndex === 0 ? 2 : 1,
    });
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
              cacheComposition={false}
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

    const reload = () => {
      setTimeout(() => {
        refetchOtherTab();
        refetchData();
      }, 500);
    };

    useImperativeHandle(ref, () => ({ reload }));

    return (
      <Animated.FlatList
        ref={onGetRef}
        scrollToOverflowEnabled
        ListEmptyComponent={emptyFallback}
        ListFooterComponent={renderFooter}
        ListHeaderComponent={() => <View style={{ height: overAllMargin }} />}
        bounces={Platform.OS === 'ios'}
        data={data}
        keyExtractor={(_, index) => index.toString()}
        numColumns={numCols}
        renderItem={renderItem}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          minHeight: windowHeight - tabBarHeight,
          paddingHorizontal: overAllMargin,
          paddingTop: headerHeight + tabBarHeight,
          paddingBottom: 32,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingByUser}
            progressViewOffset={
              Platform.OS === 'ios' ? undefined : headerHeight + tabBarHeight
            }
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
    );
  }
);

const CollapsibleTabView = forwardRef(
  ({ header, setTabIndex, tabIndex, renderItem, onAddMemes }: Props, ref) => {
    const tabSceneRef = useRef<{ reload: () => void }>(null);

    const { data: ugcProfile } = useFetchUgcProfile({
      select: (data) => data.ugcUser,
    });
    const { data: allUgcRelatedConfigs } = useFetchInitData({
      select: (data) => data.allUgcRelatedConfigs,
    });
    const { data: memesData } = useFetchMemesQuery({
      publishSection: 1,
    });
    const profileMemes = useMemo(() => {
      if (!memesData) return [];

      const uniqueMemeIds = new Set<number>();
      const uniqueMemes: ProfileUgcMeme[] = [];

      memesData.pages.forEach((page) => {
        (page.items as ProfileUgcMeme[]).forEach((item) => {
          if (!uniqueMemeIds.has(item.ugcMemeId)) {
            uniqueMemeIds.add(item.ugcMemeId);
            uniqueMemes.push(item);
          }
        });
      });

      return uniqueMemes;
    }, [memesData]);

    const { data: memeverseData } = useFetchMemesQuery({
      publishSection: 2,
    });
    const memeverseMemes = useMemo(() => {
      if (!memeverseData) return [];

      const uniqueMemeIds = new Set<number>();
      const uniqueMemes: MemeverseUgcMeme[] = [];

      memeverseData.pages.forEach((page) => {
        (page.items as MemeverseUgcMeme[]).forEach((item) => {
          if (!uniqueMemeIds.has(item.ugcMemeId)) {
            uniqueMemeIds.add(item.ugcMemeId);
            uniqueMemes.push(item);
          }
        });
      });

      return uniqueMemes;
    }, [memeverseData]);

    const [headerHeight, setHeaderHeight] = useState<number>(175);

    const HeaderHeight = headerHeight ?? 0;

    const scrollY = useRef(new Animated.Value(0)).current;
    const listRefArr = useRef<{ key: string; value: FlatList | null }[]>([]);

    const listOffset = useRef<{ [key: string]: number }>({});
    const isListGliding = useRef(false);

    const refetch = () => {
      tabSceneRef.current?.reload();
    };

    useImperativeHandle(ref, () => ({ refetch }));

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

        if (!isCurrentRoute && item.value) {
          const targetOffset = isScrollBelowHeader
            ? HeaderHeight
            : Math.max(scrollValue, 0);
          if (listOffset.current[item.key] !== targetOffset) {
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

    const handleHeaderLayout = useCallback(
      (e) => {
        const measured = e.nativeEvent.layout.height;
        if (headerHeight !== measured) {
          setHeaderHeight(measured);
        }
      },
      [headerHeight]
    );

    const renderHeader = () => {
      if (
        ugcProfile?.state === 'NO_UGC_MEME_UPLOADED' ||
        memeverseMemes.length === 0
      )
        return null;
      const y = scrollY.interpolate({
        inputRange: [0, HeaderHeight],
        outputRange: [0, -HeaderHeight],
        extrapolateRight: 'clamp',
      });
      return (
        <Animated.View
          style={[styles.header, { transform: [{ translateY: y }] }]}
          onLayout={handleHeaderLayout}
        >
          {header}
        </Animated.View>
      );
    };

    const renderLabel = ({ route }) => (
      <View style={styles.labelWrapper}>
        <StyledText
          variant={routes[tabIndex].key === route.key ? 'b2-b' : 'b2-m'}
          style={{
            color:
              routes[tabIndex].key === route.key
                ? colors.primary.yaleBlue
                : colors.typography.onyx,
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
            <StyledText style={{ color: colors.common.white }} variant="c2-m">
              NEW
            </StyledText>
          </View>
        </Show>
      </View>
    );

    const renderScene = ({
      route,
    }: {
      route: { key: string; title: string };
    }) => {
      // const focused = route.key === routes[tabIndex].key;
      // const noUgcMemeUploaded = ugcProfile?.state === 'NO_UGC_MEME_UPLOADED';
      let renderedData: NewUgcMeme[] = [];
      let emptyTitle = '';
      let emptySubTitle = '';
      switch (route.key) {
        case 'profile':
          renderedData = profileMemes;
          emptyTitle = 'No memes yet';
          emptySubTitle = 'Show off your sense of humor to your matches';
          break;
        case 'memeverse':
          renderedData = memeverseMemes;
          emptyTitle = 'Post anonymously to Schmooze memeverse';
          emptySubTitle = 'and help others match based on your memes';
          break;
        default:
          break;
      }
      return (
        <TabScene
          ref={tabSceneRef}
          data={renderedData}
          headerHeight={headerHeight ?? 0}
          numCols={2}
          renderItem={renderItem}
          scrollY={scrollY}
          tabBarHeight={tabBarHeight ?? 0}
          tabIndex={tabIndex}
          emptyFallback={
            <View
              style={{
                flex: 1,
              }}
            >
              <MemeListFallback
                showAddButton
                subtitle={emptySubTitle}
                title={emptyTitle}
                onAddPress={() => {
                  if (onAddMemes) onAddMemes(route.key);
                }}
              />
            </View>
          }
          onMomentumScrollBegin={onMomentumScrollBegin}
          onMomentumScrollEnd={onMomentumScrollEnd}
          onScrollEndDrag={onScrollEndDrag}
          onGetRef={(ref) => {
            // ref?.scrollToOffset({ offset: 0, animated: true });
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
            pressColor={colors.divider.dividerBlueDiv}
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
          style={{
            flex: 1,
            marginTop:
              ugcProfile?.state === 'NO_UGC_MEME_UPLOADED' ||
              memeverseMemes.length === 0
                ? -HeaderHeight
                : 0,
          }}
          onIndexChange={(index) => {
            syncScrollOffset();
            setTabIndex(index);
            AnalyticsManager.logEvent({
              eventType: EventEnum.UGCMyMemeScreen,
              eventName: 'Tab selected',
              properties: {
                section: routes[index]['key'],
              },
            });
          }}
        />
      );
    };
    const firstTimeRef = useRef(true);

    useEffect(() => {
      if (profileMemes.length == 0 && memeverseMemes.length > 0) {
        if (firstTimeRef.current) {
          setTimeout(() => setTabIndex(1), 200);
          firstTimeRef.current = false;
        }
      }
    }, [memeverseMemes.length, profileMemes.length, setTabIndex]);

    return (
      <View style={{ flex: 1 }}>
        {renderTabView()}
        {renderHeader()}
      </View>
    );
  }
);

export default CollapsibleTabView;
