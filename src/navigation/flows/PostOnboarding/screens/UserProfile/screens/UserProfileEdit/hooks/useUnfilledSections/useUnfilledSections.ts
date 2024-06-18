import { useUserDetailsQuery } from '@hooks';

import type { ExtraProfileSection } from '../../types';

const useUnfilledSectionList = () => {
  const unfilledSectionList: Array<ExtraProfileSection> = [];
  const { data: userData } = useUserDetailsQuery();
  if (userData) {
    if ((userData.watchlist?.length ?? 0) === 0) {
      unfilledSectionList.push('SHOWS');
    }
    if ((userData.artists?.length ?? 0) === 0) {
      unfilledSectionList.push('MUSIC');
    }
  }

  return { list: unfilledSectionList };
};

export default useUnfilledSectionList;
