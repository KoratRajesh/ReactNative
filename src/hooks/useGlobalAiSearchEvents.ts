import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useMemo } from 'react';
import {
  usePaginatedShortcutMatchQuery,
  useRevealPendingMatchesPaginated,
} from './matchData';
import { useFetchAvailableItems } from './products';

const useGlobalAiSearchEvents = (source?: string) => {
  const { data: revealPendingMatchesData } = useRevealPendingMatchesPaginated({
    enabled: source === 'GLOBAL',
  });
  const revealedProfilesCount = useMemo(
    () => revealPendingMatchesData?.pages?.[0]?.pendingMatchesCountTotal ?? 0,
    [revealPendingMatchesData?.pages]
  );
  const { data: profilesList } = usePaginatedShortcutMatchQuery({
    enabled: false,
  });
  const shortcutProfiles = useMemo(() => {
    if (!profilesList?.pages?.length) return [];
    return profilesList.pages.flatMap((p) => p.pendingMatchList ?? []);
  }, [profilesList]);
  const { data: availableItems } = useFetchAvailableItems();
  const getCommonProperties = useCallback(() => {
    const defaultProperties = {
      is_ai_search_bought:
        (availableItems?.itemsAvailable?.u1AiSearchReveal || 0) > 0,
      ai_search_balance: availableItems?.itemsAvailable?.u1AiSearchReveal || 0,
      shortcut_profiles_present: shortcutProfiles.length > 0,
      unreacted_revealed_profiles: revealedProfilesCount,
    };
    return defaultProperties;
  }, [
    availableItems?.itemsAvailable?.u1AiSearchReveal,
    revealedProfilesCount,
    shortcutProfiles.length,
  ]);
  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      const defaultProperties = {
        is_ai_search_bought:
          (availableItems?.itemsAvailable?.u1AiSearchReveal || 0) > 0,
        ai_search_balance:
          availableItems?.itemsAvailable?.u1AiSearchReveal || 0,
        shortcut_profiles_present: shortcutProfiles.length > 0,
        unreacted_revealed_profiles: revealedProfilesCount,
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
    [
      availableItems?.itemsAvailable?.u1AiSearchReveal,
      revealedProfilesCount,
      shortcutProfiles.length,
    ]
  );

  return { logEvent, getCommonProperties };
};

export default useGlobalAiSearchEvents;
