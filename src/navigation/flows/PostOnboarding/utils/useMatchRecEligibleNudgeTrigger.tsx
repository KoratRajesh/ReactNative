import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useRef } from 'react';

type NudgeType =
  | 'AI_COMPLIMENT'
  | 'DROP_OFF_OFFER_COMPLIMENT'
  | 'DROP_OFF_OFFER_SUPERVIBE'
  | 'POPULAR_PROFILE'
  | 'FREE_COMPLIMENT'
  | 'COMPLIMENT_OPPORTUNITY';

interface NudgeCache {
  dailyShownCount: Partial<Record<NudgeType, number>>;
  lastShownProfileIds: Partial<Record<NudgeType, number[]>>;
  manuallyUsedProfiles: Partial<Record<NudgeType, number[]>>;
  lastResetDate: string;
  recentProfiles: number[];
  profileToNudgeMap: Partial<Record<number, NudgeType>>;
}

const STORAGE_KEY = MetaInfoStorageKeys.MatchRecEligibleNudgeTrigger;

const allTypes: NudgeType[] = [
  'AI_COMPLIMENT',
  'DROP_OFF_OFFER_COMPLIMENT',
  'DROP_OFF_OFFER_SUPERVIBE',
  'POPULAR_PROFILE',
  'FREE_COMPLIMENT',
  'COMPLIMENT_OPPORTUNITY',
];

const makeEmptyCache = (): NudgeCache => {
  const dailyShownCount: Partial<Record<NudgeType, number>> = {};
  const lastShownProfileIds: Partial<Record<NudgeType, number[]>> = {};
  const manuallyUsedProfiles: Partial<Record<NudgeType, number[]>> = {};

  allTypes.forEach((t) => {
    dailyShownCount[t] = 0;
    lastShownProfileIds[t] = [];
    manuallyUsedProfiles[t] = [];
  });

  return {
    dailyShownCount,
    lastShownProfileIds,
    manuallyUsedProfiles,
    lastResetDate: new Date().toDateString(),
    recentProfiles: [],
    profileToNudgeMap: {},
  };
};

const useMatchRecEligibleNudgeTrigger = () => {
  const cacheRef = useRef<NudgeCache | null>(null);

  const readCache = useCallback((): NudgeCache => {
    if (cacheRef.current) return cacheRef.current;

    try {
      const raw = primitiveStorage.getString(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Partial<NudgeCache>) : {};
      const base = makeEmptyCache();
      const merged: NudgeCache = {
        ...base,
        ...parsed,
        dailyShownCount: {
          ...base.dailyShownCount,
          ...(parsed?.dailyShownCount ?? {}),
        },
        lastShownProfileIds: {
          ...base.lastShownProfileIds,
          ...(parsed?.lastShownProfileIds ?? {}),
        },
        manuallyUsedProfiles: {
          ...base.manuallyUsedProfiles,
          ...(parsed?.manuallyUsedProfiles ?? {}),
        },
        recentProfiles: Array.isArray(parsed?.recentProfiles)
          ? parsed.recentProfiles
          : [],
        profileToNudgeMap: parsed?.profileToNudgeMap ?? {},
      };
      cacheRef.current = merged;
      return merged;
    } catch {
      const empty = makeEmptyCache();
      cacheRef.current = empty;
      return empty;
    }
  }, []);

  const writeCache = useCallback((cache: NudgeCache) => {
    try {
      primitiveStorage.set(STORAGE_KEY, JSON.stringify(cache));
      cacheRef.current = cache;
    } catch {
      console.warn('Failed to write nudge cache');
    }
  }, []);

  const resetIfNeeded = useCallback((cache: NudgeCache) => {
    const today = new Date().toDateString();
    if (cache.lastResetDate !== today) {
      console.log('===>  [Nudge] Resetting daily counts');
      allTypes.forEach((t) => {
        cache.dailyShownCount[t] = 0;
        cache.lastShownProfileIds[t] = [];
      });
      cache.lastResetDate = today;
    }
  }, []);

  const storeProfileView = useCallback(
    (profileId?: number) => {
      if (profileId == null) return;
      const cache = readCache();

      // Prevent duplicate
      if (!cache.recentProfiles.includes(profileId)) {
        cache.recentProfiles.push(profileId);
        if (cache.recentProfiles.length > 100) cache.recentProfiles.shift(); // keep last 100
      }

      writeCache(cache);
      console.log(
        `===>  [Nudge] Profile viewed: ${profileId} Recent: [${cache.recentProfiles.join(
          ', '
        )}]`
      );
    },
    [readCache, writeCache]
  );

  const profileGapTooSmall = useCallback(
    (cache: NudgeCache, type: NudgeType, profileId: number): boolean => {
      const lastShownIds = cache.lastShownProfileIds[type] ?? [];
      const lastShown = lastShownIds[lastShownIds.length - 1];
      if (!lastShown) return false;

      const seq = cache.recentProfiles ?? [];
      const lastIdx = seq.lastIndexOf(lastShown);
      const currIdx = seq.lastIndexOf(profileId);
      if (lastIdx === -1 || currIdx === -1) return false;

      const diff = currIdx - lastIdx;
      return diff > 0 && diff <= 2;
    },
    []
  );

  const markNudgeShown = useCallback(
    (type: NudgeType, profileId?: number) => {
      if (profileId == null) return;
      const cache = readCache();
      resetIfNeeded(cache);

      cache.dailyShownCount[type] = (cache.dailyShownCount[type] ?? 0) + 1;
      cache.lastShownProfileIds[type] = [
        ...(cache.lastShownProfileIds[type] ?? []),
        profileId,
      ].slice(-50);
      cache.profileToNudgeMap[profileId] = type;

      writeCache(cache);
      console.log(`===>  [Nudge] Marked ${type} shown on profile ${profileId}`);
    },
    [readCache, resetIfNeeded, writeCache]
  );

  const skipProfileForType = useCallback(
    (type: NudgeType, profileId?: number) => {
      if (profileId == null) return;
      const cache = readCache();
      cache.profileToNudgeMap[profileId] = type;
      writeCache(cache);
      console.log(`===>  [Nudge] Skipping ${type} for profile ${profileId}`);
    },
    [readCache, writeCache]
  );

  const isNudgeEligible = useCallback(
    (type: NudgeType, profileId?: number): boolean => {
      if (profileId == null) return false;
      const cache = readCache();
      resetIfNeeded(cache);

      // Already has any nudge
      if (cache.profileToNudgeMap[profileId]) {
        return false;
      }

      // Daily max 2 per type
      if ((cache.dailyShownCount[type] ?? 0) >= 2) {
        return false;
      }

      // Last shown check for same type
      if ((cache.lastShownProfileIds[type] ?? []).includes(profileId))
        return false;

      // Gap check
      if (profileGapTooSmall(cache, type, profileId)) return false;

      console.log(`===>  [Nudge] Eligible for ${type} on profile ${profileId}`);
      return true;
    },
    [readCache, resetIfNeeded, profileGapTooSmall]
  );

  return {
    storeProfileView,
    isNudgeEligible,
    markNudgeShown,
    skipProfileForType,
  };
};

export default useMatchRecEligibleNudgeTrigger;
