import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';
// updateInitData
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import type { InitData } from '@types';
import { updateInitData } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

// import Constants from 'expo-constants';

type SaveUserProfileAPI = typeof updateInitData;
type ApiParams = Parameters<SaveUserProfileAPI>[0];
type UserData = ApiParams['payload'];
type ApiReturnType = ReturnType<SaveUserProfileAPI>;

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    Nullable<UserData>,
    InitData
  >,
  'mutationFn'
>;

const useInitDataMutation = ({
  onError,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const useInitMutation = useMutation({
    mutationFn: (payload) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      const prevData = queryClient.getQueryData<InitData>(
        QueryKeyGenerator.InitData()
      );

      const payloadObj = {
        ...prevData?.userAppConfig,
        ...payload,
      };
      return updateInitData({
        authToken,
        payload: payloadObj,
        updated_data: payload,
      });
    },
    onSuccess: (data, userData, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (prevData: InitData) => {
          return {
            ...prevData,
            userAppConfig: { ...prevData.userAppConfig, ...userData },
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, userData, context);
      }
    },
    onError: (error, variables, oldUserData) => {
      // Roll back data updates and reflect the previous data before mutation.
      queryClient.setQueryData(QueryKeyGenerator.SelfUser(), oldUserData);

      if (onError) {
        onError(error, variables, oldUserData);
      }
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });

  return useInitMutation;
};

export default useInitDataMutation;
