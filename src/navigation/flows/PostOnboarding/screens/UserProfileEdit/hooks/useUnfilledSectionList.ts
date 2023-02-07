import { useUserDetailsPartialQuery } from '@hooks';

import { ExtraProfileSection } from '../types';

const useUnfilledSectionList = () => {
  const { data: unfilledSections = [] } = useUserDetailsPartialQuery({
    select: (userData) => {
      const unfilledSectionList: Array<ExtraProfileSection> = [];

      if ((userData.memes?.length ?? 0) === 0) {
        unfilledSectionList.push('MEMES');
      }
      if ((userData.artists?.length ?? 0) === 0) {
        unfilledSectionList.push('MUSIC');
      }
      if ((userData.gallery?.length ?? 0) === 0) {
        unfilledSectionList.push('PHOTOS');
      }
      if ((userData.prompt?.length ?? 0) === 0) {
        unfilledSectionList.push('PROMPT');
      }
      if ((userData.school?.length ?? 0) === 0) {
        unfilledSectionList.push('SCHOOL');
      }
      if ((userData.watchlist?.length ?? 0) === 0) {
        unfilledSectionList.push('WATCHLIST');
      }
      if ((userData.work?.length ?? 0) === 0) {
        unfilledSectionList.push('WORK');
      }

      return unfilledSectionList;
    },
    notifyOnChangeProps: ['data'],
  });

  return { list: unfilledSections };
};

export default useUnfilledSectionList;
