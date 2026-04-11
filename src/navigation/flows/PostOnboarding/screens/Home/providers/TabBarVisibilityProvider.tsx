import { ReactNode, createContext, useContext, useMemo } from 'react';
import {
  SharedValue,
  useAnimatedScrollHandler,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface TabBarVisibilityContextValue {
  translateY: SharedValue<number>;
}

const TabBarVisibilityContext =
  createContext<TabBarVisibilityContextValue | null>(null);

export const TabBarVisibilityProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const translateY = useSharedValue(0);

  const value = useMemo(() => ({ translateY }), [translateY]);

  return (
    <TabBarVisibilityContext.Provider value={value}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
};

export const useTabBarVisibility = () => {
  const context = useContext(TabBarVisibilityContext);
  if (!context) {
    throw new Error(
      'useTabBarVisibility must be used within TabBarVisibilityProvider'
    );
  }
  return context;
};

export const useOptionalTabBarVisibility = () => {
  return useContext(TabBarVisibilityContext);
};

export const useTabBarScrollHandler = () => {
  const context = useOptionalTabBarVisibility();
  const lastScrollY = useSharedValue(0);

  return useAnimatedScrollHandler({
    onBeginDrag: (event) => {
      if (!context) return;
      // Sync lastScrollY when a new drag begins so diff is accurate
      // even after switching between FlatList and ScrollView
      lastScrollY.value = Math.max(0, event.contentOffset.y);
    },
    onScroll: (event) => {
      if (!context) return;
      const { translateY } = context;
      const currentScrollY = Math.max(0, event.contentOffset.y);
      const diff = currentScrollY - lastScrollY.value;
      const { height: layoutHeight } = event.layoutMeasurement;
      const { height: contentHeight } = event.contentSize;

      if (currentScrollY <= 0) {
        // At top — always show
        translateY.value = withTiming(0, { duration: 200 });
      } else if (
        contentHeight > 0 &&
        currentScrollY + layoutHeight >= contentHeight - 10
      ) {
        // At bottom — always show
        translateY.value = withTiming(0, { duration: 200 });
      } else if (diff > 2) {
        // Scrolling down — hide
        translateY.value = withTiming(150, { duration: 300 });
      } else if (diff < -2) {
        // Scrolling up — show
        translateY.value = withTiming(0, { duration: 200 });
      }

      lastScrollY.value = currentScrollY;
    },
  });
};
