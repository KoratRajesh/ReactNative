import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { getPokeProfiles } from '@api';
import { useSignInStatus } from '../auth';
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { MemeSwipeableItem } from '@types';
import { useQueryClient } from '@providers';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { useFetchInitData, useInitDataMutation } from '@hooks';

type APIResponse = Awaited<ReturnType<typeof getPokeProfiles>>;
export type ToPokeProfilesQueryData = APIResponse;
const useToPokeProfiles = () => {
  const { data: config } = useFetchInitData();
  const { mutate: initData } = useInitDataMutation();
  const client = useQueryClient();
  const addPokeIntroCard = useCallback(() => {
    const pokeIntroCard: MemeSwipeableItem = {
      id: -16,
      hasAudio: false,
      meta: '',
      score: 0,
      type: 'image',
      tags: [],
      bucket: 'poke_intro_card',
      thumbnailUrl: '',
      blurhash: '',
      contentUrl: '',
      isLastItem: false,
      shareThumbnailUrl: '',
      shareUrl: '',
      isPromo: false,
    };
    client.setQueryData(
      QueryKeyGenerator.SwipeableMemes(),
      (oldData: SwipeableContentQueryData) => {
        if (!oldData?.list) return oldData;
        const updatedList = oldData.list.filter(
          (item) => item.bucket !== 'poke_intro_card'
        );
        return {
          ...oldData,
          list: [
            ...updatedList.slice(0, 1),
            pokeIntroCard,
            ...updatedList.slice(1),
          ],
        };
      }
    );
  }, [client]);
  const { isSignedIn } = useSignInStatus();
  return useQuery({
    queryKey: QueryKeyGenerator.PokeProfiles(),
    queryFn: async () => {
      if (!isSignedIn) {
        throw new Error('User not authenticated!');
      }
      const previousPokeProfilesData =
        client.getQueryState<ToPokeProfilesQueryData>(
          QueryKeyGenerator.PokeProfiles()
        )?.data;
      let limit = 5;
      const excluded: number[] = [];
      if (previousPokeProfilesData === undefined) {
        limit = 15;
      } else {
        previousPokeProfilesData?.suggestions?.forEach((item) => {
          excluded.push(item.otherUserProfile.userId);
        });
      }
      const { suggestions, totalPokeSuggestionCount } = await getPokeProfiles(
        limit,
        excluded
      );
      if (suggestions.length > 0) {
        addPokeIntroCard();
        initData({
          poke: {
            ...(config?.userAppConfig?.poke || {}),
            showPokeNotificationNudge: false,
            showPokeIntro: !config.userAppConfig?.poke?.showPokeIntro
              ? true
              : false,
          },
        });
      }
      return {
        suggestions: excluded.length
          ? previousPokeProfilesData?.suggestions.concat(suggestions)
          : suggestions,
        totalPokeSuggestionCount,
      };
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      console.log(error);
      Logger.error({
        error: new Error(`Failed to fetch shortcut profiles`),
      });
    },
  });
};
export default useToPokeProfiles;
