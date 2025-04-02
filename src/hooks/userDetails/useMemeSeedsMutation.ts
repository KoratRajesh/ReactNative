import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { updateMemeSeedCollectionV2 } from '@api/v1';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { SeedsAPIRawResponseV2 } from '@api/v3/tags/types';

type Api = typeof updateMemeSeedCollectionV2;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useMemeSeedsMutation = ({
  onSuccess,
  onError,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ filter_seeds, language_seeds, meme_vibe_seeds }) => {
      return await updateMemeSeedCollectionV2({
        authToken,
        filter_seeds,
        language_seeds,
        meme_vibe_seeds,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      const { filter_seeds, language_seeds, meme_vibe_seeds } = variables;
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUserMemeSeedsV2(),
        (prev: SeedsAPIRawResponseV2 | undefined) => {
          if (!prev) {
            return prev;
          }
          const isMemeseedSelected = (id: number) =>
            meme_vibe_seeds.includes(id);
          const isFilterSelected = (id: number) => filter_seeds.includes(id);
          const isLanguageSelected = (id: number) =>
            language_seeds.includes(id);

          return {
            ...prev,
            data: {
              ...prev.data,
              memeVibeSeeds: prev.data.memeVibeSeeds.map((category) => ({
                ...category,
                topics: category.topics.map((topic) => ({
                  ...topic,
                  isFollowed: isMemeseedSelected(topic.tagId),
                  subtopics: topic.subtopics
                    ? topic.subtopics.map((subtopic) => ({
                        ...subtopic,
                        isFollowed: isMemeseedSelected(subtopic.tagId),
                      }))
                    : undefined,
                })),
              })),
              filterSeeds: prev.data.filterSeeds.map((filter) => ({
                ...filter,
                isFollowed: isFilterSelected(filter.tagId),
              })),
              languageSeeds: prev.data.languageSeeds.map((language) => ({
                ...language,
                isFollowed: isLanguageSelected(language.tagId),
              })),
            },
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};

export default useMemeSeedsMutation;
