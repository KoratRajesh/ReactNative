import { useMemo } from 'react';
import { usePaginatedShortcutMatchQuery } from './matchData';
import { useFetchInitData } from './misc';
import { UserClickedNotifyMe } from '@navigation/flows/PostOnboarding/screens/Home/screens/Shortcut/types';
import useShortcutConfigInfo from './useShortcutConfigInfo';

const useShortcutCurrentStatus = (): string => {
  const { data: configData } = useFetchInitData({});
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const { data: shortcutConfig, eligiblePlans } = useShortcutConfigInfo();

  return useMemo(() => {
    const pages = profilesList?.pages ?? [];
    const lastPage = pages.at(-1);
    const isShortcutMinPostsInteracted =
      !!lastPage?.isShortcutMinPostsInteracted;
    const isShortcutMatchAvailable =
      shortcutConfig?.shortcutMatchAvailabilityState === 2;
    const canScheduleReminder = !!lastPage?.canScheduleReminder;
    const showShortcutIntro = !!configData?.userAppConfig?.showShortcutIntro;
    const totalProfiles = lastPage?.pendingMatchesTotalCount ?? 0;
    const isShortcutAvailable = eligiblePlans.length > 0;
    // Deduplicate pending matches by userId
    const seen = new Set<number>();
    const filteredData = pages
      .flatMap((p) => p.pendingMatchList ?? [])
      .filter(
        (m) =>
          !seen.has(m.otherUserProfile.userId) &&
          seen.add(m.otherUserProfile.userId)
      );
    const showIntro =
      isShortcutMatchAvailable ||
      !isShortcutMinPostsInteracted ||
      configData?.userAppConfig?.showShortcutIntro === false;
    const showListState =
      isShortcutMinPostsInteracted &&
      showShortcutIntro &&
      (isShortcutMatchAvailable || totalProfiles > 0);
    const notifyClicked = UserClickedNotifyMe.clicked || !canScheduleReminder;
    if (showListState) {
      if (totalProfiles <= 0) return 'Get Shortcut';
      if (isShortcutAvailable && totalProfiles === filteredData.length)
        return 'See more profiles';
      return '';
    }

    if (showIntro) {
      return showShortcutIntro
        ? 'Get profiles now disabled'
        : 'Get profiles now enabled';
    }

    return notifyClicked ? 'Will notify you' : 'Notify me';
  }, [
    profilesList?.pages,
    shortcutConfig?.shortcutMatchAvailabilityState,
    configData?.userAppConfig?.showShortcutIntro,
    eligiblePlans.length,
  ]);
};

export default useShortcutCurrentStatus;
