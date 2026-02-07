import { useEffect, useRef } from 'react';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useIsFocused } from '@react-navigation/native';

interface UseSchmoozedYouRefetchProps {
  refetchAfterSecs: number | undefined;
  appShouldHardRefresh: boolean | undefined;
  refetch: () => void;
  isEnabled: boolean;
}

/**
=> to manage refetching of Schmoozed You matches based on the `refetchAfterSecs` value.
=> When `appShouldHardRefresh` is true:
=> Only runs when the screen is focused
=> Clears the timer when the component unmounts or screen loses focus
=> The refetch will trigger a hard refresh (complete reload)
=> Sets the appropriate refetch condition in storage
 */

const useSchmoozedYouRefetch = ({
  refetchAfterSecs,
  appShouldHardRefresh,
  refetch,
  isEnabled,
}: UseSchmoozedYouRefetchProps) => {
  const isFocused = useIsFocused();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastRefetchTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // Only set up timer if:
    // 1. Feature is enabled
    // 2. Screen is focused
    // 3. We have a valid refetchAfterSecs value
    // 4. We're not in a hard refresh state (hard refresh should only happen once)
    if (
      !isEnabled ||
      !isFocused ||
      !refetchAfterSecs ||
      refetchAfterSecs <= 0
    ) {
      return;
    }

    const now = Date.now();
    const timeSinceLastRefetch = now - lastRefetchTimeRef.current;
    const refetchAfterMs = refetchAfterSecs * 1000;

    // If we recently refetched, adjust the timer accordingly
    const adjustedDelay = Math.max(0, refetchAfterMs - timeSinceLastRefetch);

    console.log(
      `==> SY Refetch Setting up refetch timer for ${adjustedDelay / 1000}s`
    );

    timerRef.current = setTimeout(() => {
      console.log('==> SY Timer triggered, initiating refetch');

      // Set the refetch condition to indicate app requested refresh
      primitiveStorage.set(MetaInfoStorageKeys.SYRefetchCondition, 'refetch');

      // Update last refetch time
      lastRefetchTimeRef.current = Date.now();

      // Trigger the refetch
      refetch();
    }, adjustedDelay);

    // Cleanup function
    return () => {
      if (timerRef.current) {
        console.log('==> SY Clearing refetch timer');
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [refetchAfterSecs, appShouldHardRefresh, isFocused, isEnabled, refetch]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);
};

export default useSchmoozedYouRefetch;
