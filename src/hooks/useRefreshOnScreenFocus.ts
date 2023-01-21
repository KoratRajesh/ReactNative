import { useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';

const useRefreshOnScreenFocus = <T>(refreshProcess: () => Promise<T>) => {
  const firstTimeRef = useRef(true);

  const runProcessOnRefocus = useCallback(() => {
    // Avoid calling the "refresh process" for the first time.
    if (firstTimeRef.current) {
      firstTimeRef.current = false;
      return;
    }

    refreshProcess();
  }, [refreshProcess]);

  useFocusEffect(runProcessOnRefocus);
};

export default useRefreshOnScreenFocus;
