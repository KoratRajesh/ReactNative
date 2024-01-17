import { StyledText } from '@components';
import { colors } from '@foundation';
import { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Dimensions,
  Animated,
  FlatList,
  RefreshControl,
  ViewStyle,
} from 'react-native';
import { TabView, TabBar } from 'react-native-tab-view';
type Item = number; // replace with a type that makes sense for the grid

type TabSceneProps = {
  numCols: number;
  headerHeight: number;
  tabBarHeight: number;
  data: Item[];
  renderItem: ({
    item,
    index,
  }: {
    item: Item;
    index: number;
  }) => React.ReactElement | null;
  onGetRef: React.RefCallback<FlatList>;
  scrollY: Animated.Value;
  onScrollEndDrag: () => void;
  onMomentumScrollEnd: () => void;
  onMomentumScrollBegin: () => void;
};

const commonItemStyles = (columns: number, index: number): ViewStyle => {
  return {
    alignItems: 'center',
    backgroundColor: c1,
    borderRadius: 8,
    justifyContent: 'center',
    marginLeft: index % columns === 0 ? 0 : overAllMargin,
    marginVertical: overAllMargin,
    aspectRatio: 1,
    height: calculateItemSize(columns),
  };
};

const calculateItemSize = (numColumns: number): number => {
  const itemMargin = 10; // Adjust this as needed

  return (windowWidth - itemMargin * (numColumns + 1)) / numColumns;
};
const TAB_BG = '#C7E5F9';
const windowWidth = Dimensions.get('window').width;
const overAllMargin = 4;
const tab1Data = Array(40)
  .fill(0)
  .map((_, i) => i);
const tab2Data = Array(40)
  .fill(0)
  .map((_, i) => i);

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
}: TabSceneProps) => {
  const windowHeight = Dimensions.get('window').height;
  const [isRefetchingByUser, setIsRefetchingByUser] = useState(false);
  const refetchByUser = () => {
    setIsRefetchingByUser(true);
    setTimeout(() => {
      setIsRefetchingByUser(false);
    }, 3000);
  };

  return (
    <Animated.FlatList
      ref={onGetRef}
      scrollToOverflowEnabled
      data={data}
      keyExtractor={(_, index) => index.toString()}
      numColumns={numCols}
      renderItem={renderItem}
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        alignItems: 'center',
        minHeight: windowHeight - tabBarHeight,
        paddingHorizontal: overAllMargin,
        paddingTop: headerHeight + tabBarHeight,
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetchingByUser}
          onRefresh={refetchByUser}
        />
      }
      onMomentumScrollBegin={onMomentumScrollBegin}
      onMomentumScrollEnd={onMomentumScrollEnd}
      onScrollEndDrag={onScrollEndDrag}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        {
          useNativeDriver: true,
        }
      )}
    />
  );
};
const c1 = '#aaa';

const CollapsibleTabView = ({ header }: { header: JSX.Element }) => {
  const [tabIndex, setTabIndex] = useState(0);
  const [tabBarHeight, setTabBarHeight] = useState<number>();
  const [headerHeight, setHeaderHeight] = useState<number>();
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
        {header}
      </Animated.View>
    );
  };

  const rednerTab1Item = ({ item, index }) => {
    const styles = commonItemStyles(2, index);
    return (
      <View style={styles}>
        <Text>{item}</Text>
      </View>
    );
  };

  const rednerTab2Item = ({ item, index }) => {
    const styles = commonItemStyles(3, index);
    return (
      <View style={styles}>
        <Text>{item}</Text>
      </View>
    );
  };

  const renderLabel = ({ route }) => {
    return (
      <StyledText style={[styles.label, styles.borderStyles]}>
        {route.title}
      </StyledText>
    );
  };

  const renderScene = ({
    route,
  }: {
    route: { key: string; title: string };
  }) => {
    // const focused = route.key === routes[tabIndex].key;
    let numCols;
    let data;
    let renderItem;
    switch (route.key) {
      case 'profile':
        numCols = 2;
        data = tab1Data;
        renderItem = rednerTab1Item;
        break;
      case 'memeverse':
        numCols = 3;
        data = tab2Data;
        renderItem = rednerTab2Item;
        break;
      default:
        return null;
    }
    return (
      <TabScene
        data={data}
        headerHeight={headerHeight ?? 0}
        numCols={numCols}
        renderItem={renderItem}
        scrollY={scrollY}
        tabBarHeight={tabBarHeight ?? 0}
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
    const y = scrollY.interpolate({
      inputRange: [0, HeaderHeight],
      outputRange: [HeaderHeight, 0],
      extrapolateRight: 'clamp',
    });
    return (
      <Animated.View
        style={{
          top: 0,
          zIndex: 1,
          position: 'absolute',
          transform: [{ translateY: y }],
          width: '100%',
        }}
        onLayout={(e) => {
          setTabBarHeight(e.nativeEvent.layout.height);
        }}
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
        onIndexChange={(index) => setTabIndex(index)}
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
const indicatorWidth = windowWidth / 2 - 20 * 2;
const styles = StyleSheet.create({
  borderStyles: {
    borderBottomColor: colors.steelBlue,
    borderBottomWidth: 3,
  },
  //   divider: { backgroundColor: colors.dividerColor, height: 24, width: 2 },
  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  indicator: {
    backgroundColor: colors.blueTypo,
    left: 20,
    width: indicatorWidth,
  },
  label: { color: colors.blueTypo },
  tab: {
    backgroundColor: TAB_BG,
    elevation: 0,
    marginBottom: 2,
    shadowOpacity: 0,
  },
});
export default CollapsibleTabView;
