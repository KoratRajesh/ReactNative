import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useMemo } from 'react';
import { usePaginatedShortcutMatchQuery } from './matchData';

const useGlobalAiSearchEvents = () => {
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const shortcutProfiles = useMemo(() => {
    if (!profilesList?.pages?.length) return [];
    return profilesList.pages.flatMap((p) => p.pendingMatchList ?? []);
  }, [profilesList]);
  const logEvent = useCallback(
    (
      eventName: string,
      eventType: EventEnum,
      properties?: Record<string, unknown>
    ) => {
      const defaultProperties = {
        shortcut_profiles: shortcutProfiles.length,
      };

      AnalyticsManager.logEvent({
        eventName,
        eventType,
        properties: {
          ...defaultProperties,
          ...properties,
        },
      });
    },
    [shortcutProfiles]
  );

  return { logEvent };
};

export default useGlobalAiSearchEvents;
