import { useEffect } from 'react';
import { useSharedValue, withTiming } from 'react-native-reanimated';

interface Args {
  isActive: boolean;
}

const useTabBarIconAnimation = ({ isActive }: Args) => {
  /**
   * Ranges from 0 to 1. When active, the value is 1. Otherwise, the value is 0 in
   * inactive state.
   */
  const activeAnimation = useSharedValue(isActive ? 1 : 0);
  useEffect(() => {
    activeAnimation.value = withTiming(isActive ? 1 : 0, { duration: 150 });
  }, [isActive, activeAnimation]);

  return activeAnimation;
};

export default useTabBarIconAnimation;
