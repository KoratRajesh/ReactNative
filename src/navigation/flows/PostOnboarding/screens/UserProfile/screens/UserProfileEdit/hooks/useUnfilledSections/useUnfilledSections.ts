import { useUserDetailsQuery } from '@hooks';

import type { ExtraProfileSection } from '../../types';

const useUnfilledSectionList = () => {
  const unfilledSectionList: Array<ExtraProfileSection> = [];
  const { data: userData } = useUserDetailsQuery();
  if (userData) {
    if ((userData.prompt?.length ?? 0) === 0) {
      unfilledSectionList.push('PROMPT');
    }
    if ((userData.artists?.length ?? 0) === 0) {
      unfilledSectionList.push('MUSIC');
    }

    if ((userData.watchlist?.length ?? 0) === 0) {
      unfilledSectionList.push('SHOWS');
    }
  }

  return { list: unfilledSectionList };
};

export default useUnfilledSectionList;
