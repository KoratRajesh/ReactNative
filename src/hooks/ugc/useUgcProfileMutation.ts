// updateUgcProfile
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { updateUgcProfile } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { useAuth } from '../auth';
import { queryClient } from '@providers';
import { UgcProfileQueryData } from './useFetchUgcProfile';

type MemeUploadApi = typeof updateUgcProfile;
type ApiParams = Parameters<MemeUploadApi>[0];
type ApiReturnType = ReturnType<MemeUploadApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useUgcProfileMutation = ({ onSuccess, onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      return await updateUgcProfile({
        authToken,
        payload,
      });
    },
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.UgcProfile(),
        (prev: UgcProfileQueryData) => {
          return {
            ...prev,
            ugcUser: {
              ...prev.ugcUser,
              publishSourcesCard: {
                ...prev.ugcUser.publishSourcesCard,
                publishSourcesPref:
                  prev.ugcUser.publishSourcesCard.publishSourcesPref.map(
                    (item) => {
                      return {
                        ...item,
                        is_selected:
                          variables.payload.publishSourcesPref.includes(
                            item.id
                          ),
                      };
                    }
                  ),
              },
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
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useUgcProfileMutation;
