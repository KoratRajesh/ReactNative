import { useCallback, useEffect, useRef } from 'react';
import { OracleCuratedForYouCategorie } from '@api/v3/matches/types';
import useFetchInitData from './useFetchInitData';
import useInitDataMutation from './useInitDataMutation';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

const NEW_BADGE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const useMatchmakerNewBadge = (categories: OracleCuratedForYouCategorie[]) => {
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: updateInitData } = useInitDataMutation();
  const queryClient = useQueryClient();

  // Track which categories were empty on the previous render
  const previousEmptyCategoriesRef = useRef<Set<string>>(new Set());
  // Guard against running the effect twice with the same data
  const lastProcessedCategoriesRef = useRef<string>('');

  useEffect(() => {
    if (!categories.length || !userAppConfig) return;

    const serialized = categories
      .map((c) => `${c.categoryName}:${c.profiles?.length ?? 0}`)
      .join(',');

    // Skip if categories haven't changed
    if (serialized === lastProcessedCategoriesRef.current) return;
    lastProcessedCategoriesRef.current = serialized;

    const now = Date.now();
    const currentNewCategories: Record<string, number> = {
      ...(userAppConfig.matchmakerNewCategories ?? {}),
    };
    let changed = false;

    categories.forEach((cat) => {
      const hasProfiles = (cat.profiles?.length ?? 0) > 0;
      const wasEmpty = previousEmptyCategoriesRef.current.has(cat.categoryName);

      if (hasProfiles && wasEmpty) {
        // This category transitioned from empty → has profiles → mark as new
        if (!currentNewCategories[cat.categoryName]) {
          currentNewCategories[cat.categoryName] = now;
          changed = true;
        }
      }
    });

    // Evict expired badges (> 24h old)
    Object.keys(currentNewCategories).forEach((catName) => {
      if (now - currentNewCategories[catName] > NEW_BADGE_TTL_MS) {
        delete currentNewCategories[catName];
        changed = true;
      }
    });

    // Update ref with currently-empty categories for next render
    previousEmptyCategoriesRef.current = new Set(
      categories
        .filter((c) => (c.profiles?.length ?? 0) === 0)
        .map((c) => c.categoryName)
    );

    if (changed) {
      // Optimistically update the cache first
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (prevData: InitData) => ({
          ...prevData,
          userAppConfig: {
            ...prevData.userAppConfig,
            matchmakerNewCategories: currentNewCategories,
          },
        })
      );
      // Persist to server
      updateInitData({ matchmakerNewCategories: currentNewCategories });
    }
  }, [categories, userAppConfig, updateInitData, queryClient]);

  /**
   * Returns true if the given category should show the NEW badge.
   */
  const isNewCategory = useCallback(
    (categoryName: string): boolean => {
      const newCategories = userAppConfig?.matchmakerNewCategories ?? {};
      const timestamp = newCategories[categoryName];
      if (!timestamp) return false;
      return Date.now() - timestamp <= NEW_BADGE_TTL_MS;
    },
    [userAppConfig?.matchmakerNewCategories]
  );

  /**
   * Call this when the user interacts with any profile or insight in a category.
   * It clears the NEW badge for that category immediately.
   */
  const markCategoryInteracted = useCallback(
    (categoryName: string) => {
      const newCategories = {
        ...(userAppConfig?.matchmakerNewCategories ?? {}),
      };
      if (!newCategories[categoryName]) return; // nothing to clear
      delete newCategories[categoryName];

      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (prevData: InitData) => ({
          ...prevData,
          userAppConfig: {
            ...prevData.userAppConfig,
            matchmakerNewCategories: newCategories,
          },
        })
      );
      updateInitData({ matchmakerNewCategories: newCategories });
    },
    [userAppConfig?.matchmakerNewCategories, updateInitData, queryClient]
  );

  return { isNewCategory, markCategoryInteracted };
};

export default useMatchmakerNewBadge;
