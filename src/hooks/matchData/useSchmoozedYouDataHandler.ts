import { getFullViewForUserIds } from '@api';
import { MatchProfile } from '@api/v3/matches/types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { ProfileFullData } from './useGetProfileFullData';

let IDS: number[] = [];

const useSchmoozedYouDataHandler = () => {
  const queryClient = useQueryClient();

  const getDataForUserIds = async (userIds: number[]) => {
    const data = queryClient.getQueryData<ProfileFullData>(
      QueryKeyGenerator.ProfileFullData()
    );

    const userIdsWithoutData = userIds.filter(
      (userId) => data?.[userId] === undefined
    );

    if (userIdsWithoutData.length === 0) {
      return data;
    }

    if (userIdsWithoutData.every((id) => IDS.includes(id))) {
      return data;
    }
    IDS = [...userIdsWithoutData];

    const fullViewData = await getFullViewForUserIds(userIdsWithoutData);
    const newDataMap = {};
    fullViewData.forEach((match) => {
      if (match) {
        newDataMap[match.otherUserProfile.userId] = match;
      }
    });
    IDS = [];
    const newData = {
      ...newDataMap,
      ...data,
    };
    queryClient.setQueryData(QueryKeyGenerator.ProfileFullData(), newData);
    return newData;
  };

  const addProfilesToCache = (profiles: MatchProfile[]) => {
    const newDataMap = {};
    const data = queryClient.getQueryData<ProfileFullData>(
      QueryKeyGenerator.ProfileFullData()
    );

    profiles.forEach((profile) => {
      newDataMap[profile.otherUserProfile.userId] = profile;
    });

    const newData = {
      ...data,
      ...newDataMap,
    };

    queryClient.setQueryData(QueryKeyGenerator.ProfileFullData(), newData);
  };

  return { getDataForUserIds, addProfilesToCache };
};

export default useSchmoozedYouDataHandler;
