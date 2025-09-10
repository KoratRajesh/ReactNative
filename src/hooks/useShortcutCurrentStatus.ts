import { useMemo } from 'react';
import { usePaginatedShortcutMatchQuery } from './matchData';
import { useFetchInitData } from './misc';
import { MatchProfile } from '@types';
import { UserClickedNotifyMe } from '@navigation/flows/PostOnboarding/screens/Home/screens/Shortcut/types';

const useShortcutCurrentStatus = (): string => {
  const { data: configData } = useFetchInitData({});
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const currentStatus = useMemo(() => {
    const pages = profilesList?.pages ?? [];
    const lastPage = pages.at(-1);
    const isShortcutMinPostsInteracted =
      lastPage?.isShortcutMinPostsInteracted ?? false;
    const isShortcutMatchAvailable = !!lastPage?.isShortcutMatchAvailable;
    const canScheduleReminder = !!lastPage?.canScheduleReminder;
    const showShortcutIntro = configData?.userAppConfig?.showShortcutIntro;
    const totalProfiles = lastPage?.pendingMatchesTotalCount ?? 0;
    const isShortcutAvailable = lastPage?.shortcutScreen !== undefined;
    // Deduplicate profiles
    const seen = new Set<number>();
    const filteredData: MatchProfile[] = pages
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
  }, [profilesList, configData]);

  return currentStatus;
};

export default useShortcutCurrentStatus;
