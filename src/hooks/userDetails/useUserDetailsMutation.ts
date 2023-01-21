import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { saveUserProfile } from '@api';

import { QueryKeyGenerator } from '@utils';

import { UserProfile } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SaveUserProfileAPI = typeof saveUserProfile;
type ApiParams = Parameters<SaveUserProfileAPI>[0];
type UserData = ApiParams['userData'];
type ApiReturnType = ReturnType<SaveUserProfileAPI>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, UserData, unknown>,
  'mutationFn'
>;

const useUserDetailsMutation = ({
  onMutate,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const userDetailsMutation = useMutation({
    mutationFn: (userData) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return saveUserProfile({
        authToken,
        userData,
      });
    },
    onMutate: (userData) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (data: UserProfile) => {
          // TODO: Remove this after initializing useUserProfile call.
          const prevData: Record<string, any> = data ?? {};

          return {
            ...prevData,
            bio: userData.bio ?? prevData.bio,
            dob: userData.dob ?? prevData.dob,
            firstName: userData.firstName ?? prevData.firstName,
            gallery: userData.gallery ?? prevData.gallery,
            matchWithGender:
              userData.matchWithGender ?? prevData.matchWithGender,
            matchWithMaxAge:
              userData.matchWithMaxAge ?? prevData.matchWithMaxAge,
            matchWithMinAge:
              userData.matchWithMinAge ?? prevData.matchWithMinAge,
            memes: userData.memes ?? prevData.memes,
            profilePhotoUrl: userData.profilePhoto ?? prevData.profilePhotoUrl,
            prompt: userData.prompt ?? prevData.prompt,
            pronouns: userData.pronouns ?? prevData.pronouns,
            school: userData.school ?? prevData.school,
            work: userData.work ?? prevData.work,
          };
        }
      );

      if (onMutate) {
        onMutate(userData);
      }
    },
    onSuccess: (data, userData, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prevData: UserProfile) => {
          return {
            ...prevData,
            reviewState: data.reviewState,
            isOnboardingComplete: data.isOnboardingComplete,
          };
        }
      );

      if (onSuccess) {
        onSuccess(data, userData, context);
      }
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });

  return userDetailsMutation;
};

export default useUserDetailsMutation;
export type { UserData as UserDetailsMutationDataParam };
