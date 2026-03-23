import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useEffect, useMemo, useState } from 'react';

import { EventEmitter } from 'events';
import { useFetchInitData, useInitDataMutation } from './misc';
import { usePaginatedShortcutMatchQuery } from './matchData';

const storageEvents = new EventEmitter();
const setStorageValue = (key: string, value: boolean) => {
  primitiveStorage.set(key, value);
  storageEvents.emit(key, value);
};

const useShortcutTabVisible = (): boolean => {
  const { mutate: initMutate } = useInitDataMutation();
  const { data: shortcutData } = usePaginatedShortcutMatchQuery();
  const { data: configData } = useFetchInitData({});
  const hideNewTag = useMemo(() => {
    return configData?.userAppConfig?.hideShortcutTabNewTag ?? false;
  }, [configData?.userAppConfig?.hideShortcutTabNewTag]);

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
    if (!shortcutData) return undefined;
    const lastPage = shortcutData?.pages?.[shortcutData.pages.length - 1];
    if (!lastPage) return false;
    return (
      lastPage.isEligibleForShortcutV2 ||
      (lastPage.pendingMatchesTotalCount ?? 0) > 0
    );
  }, [shortcutData]);

  // Sync state & storage
  useEffect(() => {
    if (isEligibleForShortcut === undefined) return;
    if (!visible && isEligibleForShortcut) {
      setStorageValue(MetaInfoStorageKeys.isEligibleForShortcut, true);
      setVisible(true);
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: 'Tab appear',
        properties: {
          ...(hideNewTag ? {} : { tag: 'new' }),
        },
      });
    } else if (visible && !isEligibleForShortcut) {
      setStorageValue(MetaInfoStorageKeys.isEligibleForShortcut, false);
      setVisible(false);
    }
  }, [hideNewTag, initMutate, isEligibleForShortcut, visible]);

  return visible;
};

export default useShortcutTabVisible;
