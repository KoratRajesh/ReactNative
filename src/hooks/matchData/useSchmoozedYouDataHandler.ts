import { MatchProfile } from '@api/v3/matches/types';
import { ProfileFullData } from './useGetProfileFullData';
import { QueryKeyGenerator } from '@utils';
import { getFullViewForUserIds } from '@api';
import { useQueryClient } from '@providers';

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

    console.log('IDS', IDS);
    console.log('userIdsWithoutData', userIdsWithoutData);
    if (userIdsWithoutData.every((id) => IDS.includes(id))) {
      console.log('data already in cache', data);
      return data;
    }
    IDS = [...userIdsWithoutData];

    const fullViewData = await getFullViewForUserIds(userIdsWithoutData);
    const newDataMap = {};
    fullViewData.forEach((match) => {
      if (match) {
        console.log('match for setting in cache', match);
        newDataMap[match.otherUserProfile.userId] = match;
      }
    });
    IDS = [];
    const newData = {
      ...newDataMap,
      ...data,
    };
    console.log('newData', newData);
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
