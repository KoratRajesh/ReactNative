import { createContext, useContext, ReactNode, useMemo } from 'react';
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

export const useTabBarScrollHandler = () => {
  const { translateY } = useTabBarVisibility();
  const lastScrollY = useSharedValue(0);

  return useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentScrollY = event.contentOffset.y;
      const diff = currentScrollY - lastScrollY.value;
      const { height: layoutHeight } = event.layoutMeasurement;
      const { height: contentHeight } = event.contentSize;

      // When near top, ensure visible
      if (currentScrollY < 50) {
        translateY.value = withTiming(0, { duration: 300 });
      } else if (currentScrollY + layoutHeight >= contentHeight - 50) {
        // Near bottom -> Show
        translateY.value = withTiming(0, { duration: 300 });
      } else if (diff > 10) {
        // Scrolling down -> Hide (slide down by 150 units)
        translateY.value = withTiming(150, { duration: 300 });
      } else if (diff < -10) {
        // Scrolling up -> Show (slide up to 0)
        translateY.value = withTiming(0, { duration: 300 });
      }

      lastScrollY.value = currentScrollY;
    },
  });
};
