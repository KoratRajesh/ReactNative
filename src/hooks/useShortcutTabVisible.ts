import { useState, useEffect, useMemo } from 'react';
import { EventEmitter } from 'events';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { usePaginatedShortcutMatchQuery } from './matchData';
import { AnalyticsManager, EventEnum } from '@managers';
import { useInitDataMutation } from './misc';

const storageEvents = new EventEmitter();
const setStorageValue = (key: string, value: boolean) => {
  primitiveStorage.set(key, value);
  storageEvents.emit(key, value);
};

const useShortcutTabVisible = (): boolean => {
  const { mutate: initMutate } = useInitDataMutation();
  const { data: shortcutData } = usePaginatedShortcutMatchQuery();
  const [visible, setVisible] = useState<boolean>(
    primitiveStorage.getBoolean(MetaInfoStorageKeys.isEligibleForShortcut) ??
      false
  );

  // Listen for external storage changes
  useEffect(() => {
    const listener = (val: boolean) => setVisible(val);
    storageEvents.on(MetaInfoStorageKeys.isEligibleForShortcut, listener);
    return () => {
      storageEvents.off(MetaInfoStorageKeys.isEligibleForShortcut, listener);
    };
  }, []);

  // Compute eligibility
  const isEligibleForShortcut = useMemo(() => {
    const lastPage = shortcutData?.pages?.[shortcutData.pages.length - 1];
    if (!lastPage) return undefined;
    return (
      lastPage.isEligibleForShortcutV2 ||
      (lastPage.pendingMatchesTotalCount ?? 0) > 0
    );
  }, [shortcutData?.pages]);

  // Sync state & storage
  useEffect(() => {
    if (isEligibleForShortcut === undefined) return;
    if (!visible && isEligibleForShortcut) {
      setStorageValue(MetaInfoStorageKeys.isEligibleForShortcut, true);
      setVisible(true);
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: 'Tab appear',
      });
    } else if (visible && !isEligibleForShortcut) {
      setStorageValue(MetaInfoStorageKeys.isEligibleForShortcut, false);
      setVisible(false);
    }
  }, [initMutate, isEligibleForShortcut, visible]);

  return visible;
};

export default useShortcutTabVisible;
