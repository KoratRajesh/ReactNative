import { useState, useEffect, useCallback } from 'react';
import { EventEmitter } from 'events';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const storageEvents = new EventEmitter();
const STORAGE_KEY = MetaInfoStorageKeys.SwipeAfterShortcutEnable;

const setStorageCount = (value: number) => {
  primitiveStorage.set(STORAGE_KEY, value);
  storageEvents.emit(STORAGE_KEY, value);
};

const getStorageCount = (): number => {
  return primitiveStorage.getNumber(STORAGE_KEY) ?? -1;
};

const useShortcutTooltipNudge = () => {
  const [memeSwipeCountAfterShortcut, setMemeSwipeCountAfterShortcut] =
    useState<number>(() => getStorageCount());

  useEffect(() => {
    const listener = (val: number) => setMemeSwipeCountAfterShortcut(val);
    storageEvents.on(STORAGE_KEY, listener);
    return () => {
      storageEvents.off(STORAGE_KEY, listener);
    };
  }, []);

  const startTrackingShortcutTooltip = useCallback(() => {
    if (memeSwipeCountAfterShortcut === -1) {
      setStorageCount(0);
    }
  }, [memeSwipeCountAfterShortcut]);

  const updateMemeSwipeShortcutCount = useCallback(
    (newValue: number) => {
      if (
        memeSwipeCountAfterShortcut >= 0 &&
        newValue !== memeSwipeCountAfterShortcut
      ) {
        setStorageCount(newValue);
      }
    },
    [memeSwipeCountAfterShortcut]
  );

  return {
    memeSwipeCountAfterShortcut,
    startTrackingShortcutTooltip,
    updateMemeSwipeShortcutCount,
  };
};

export default useShortcutTooltipNudge;
