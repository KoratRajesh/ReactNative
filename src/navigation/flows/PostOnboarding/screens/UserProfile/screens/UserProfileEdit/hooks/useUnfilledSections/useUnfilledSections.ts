import { useUserDetailsQuery } from '@hooks';

import type { ExtraProfileSection } from '../../types';

const useUnfilledSectionList = () => {
  const { data: unfilledSections = [] } = useUserDetailsQuery({
    select: (userData) => {
      const unfilledSectionList: Array<ExtraProfileSection> = [];

      if ((userData.memes?.length ?? 0) === 0) {
        unfilledSectionList.push('MEMES');
      }
      if ((userData.artists?.length ?? 0) === 0) {
        unfilledSectionList.push('MUSIC');
      }

      if ((userData.prompt?.length ?? 0) === 0) {
        unfilledSectionList.push('PROMPT');
      }

      if ((userData.watchlist?.length ?? 0) === 0) {
        unfilledSectionList.push('SHOWS');
      }

      return unfilledSectionList;
    },
    notifyOnChangeProps: ['data'],
  });

  return { list: unfilledSections };
};

export default useUnfilledSectionList;
