import { useMutation, UseMutationOptions } from '@tanstack/react-query';

import { useAuth } from './useAuth';
import { useQueryClient } from '@providers';

import { saveUserProfile } from '@api';

import { QueryKeyGenerator } from '@utils';

import { UserProfile } from '@types';

type SaveUserProfileAPI = typeof saveUserProfile;
type ApiParams = Parameters<SaveUserProfileAPI>[0];
type UserData = ApiParams['userData'];
type ApiReturnType = ReturnType<SaveUserProfileAPI>;

interface Args {
  userData: UserData;
  options: Omit<
    UseMutationOptions<Awaited<ApiReturnType>, unknown, void, unknown>,
    'mutationFn'
  >;
}

const useUserDetailsMutation = ({
  userData,
  options: { onMutate, onSuccess, ...otherOptions },
}: Args) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const userDetailsMutation = useMutation({
    mutationFn: () =>
      saveUserProfile({
        authToken,
        userData,
      }),
    onMutate: (...args) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prevData: UserProfile) => {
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
        onMutate(...args);
      }
    },
    onSuccess: (data, ...args) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prevData: UserProfile) => {
          return {
            ...prevData,
            reviewState: data.reviewState,
            isProfileComplete: data.isOnboardingComplete,
          };
        }
      );

      if (onSuccess) {
        onSuccess(data, ...args);
      }
    },
    ...otherOptions,
  });

  return userDetailsMutation;
};

export { useUserDetailsMutation };
