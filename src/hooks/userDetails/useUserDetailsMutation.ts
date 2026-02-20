import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { QueryKeyGenerator, retryCondition, retryDelayCondition } from '@utils';

import { saveUserProfile } from '@api';
import { FlowName } from '@api/v1/auth/types';
import { useQueryClient } from '@providers';
import type { UserProfile } from '@types';
import { useAuth } from '../auth';

type SaveUserProfileAPI = typeof saveUserProfile;
type ApiParams = Parameters<SaveUserProfileAPI>[0];
type UserData = ApiParams['userData'];
type ApiReturnType = ReturnType<SaveUserProfileAPI>;
type UserDataWithOnboarding = UserData & {
  isOnboarding?: boolean;
  flowName?: FlowName;
  requireOnboardingFlow?: boolean;
};
type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    Nullable<UserDataWithOnboarding>,
    UserProfile | undefined
  >,
  'mutationFn'
>;

const useUserDetailsMutation = ({
  onError,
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
      const result = saveUserProfile({
        authToken,
        userData,
        isOnboarding: userData.isOnboarding ?? false,
        requireOnboardingFlow: userData.requireOnboardingFlow ?? false,
      });
      return result;
    },
    onMutate: (userData) => {
      const oldData = queryClient.getQueryData<UserProfile>(
        QueryKeyGenerator.SelfUser()
      );
      // Update data updates instantly (treating this mutation as an "optimistic update").
      queryClient.setQueryData<Partial<UserProfile>>(
        QueryKeyGenerator.SelfUser(),
        (prevData = {}) => {
          const userMedia = userData.userMedia ?? prevData.userMedia;
          const isVerification = userMedia?.some(
            (media) => media.mediaType === 'verification'
          );
          return {
            ...prevData,
            flowName: userData?.flowName ?? oldData?.flowName,
            bio: userData.bio ?? prevData.bio,
            dob: userData.dob ?? prevData.dob,
            firstName: userData.firstName ?? prevData.firstName,
            gallery: userData.gallery ?? prevData.gallery,
            gender: userData.gender ?? prevData.gender,
            hasExpandedMatchesBracket:
              userData.hasExpandedMatchesBracket ??
              prevData.hasExpandedMatchesBracket,
            hasMatchesSlightlyAway:
              userData.hasMatchesSlightlyAway ??
              prevData.hasMatchesSlightlyAway,
            matchWithGenders:
              userData.matchWithGenders ?? prevData.matchWithGenders,
            matchWithMaxAge:
              userData.matchWithMaxAge ?? prevData.matchWithMaxAge,
            matchWithMinAge:
              userData.matchWithMinAge ?? prevData.matchWithMinAge,
            memes: userData.memes ?? prevData.memes,
            profilePhotoUrl: userData.profilePhoto ?? prevData.profilePhotoUrl,
            prompt: userData.prompt ?? prevData.prompt,
            pronouns: userData.pronouns ?? prevData.pronouns,
            school: userData.school ?? prevData.school,
            userMedia: isVerification ? prevData.userMedia : userMedia,
            work: userData.work ?? prevData.work,
            isNameHidden: userData.isNameHidden ?? prevData.isNameHidden,
            bioPromptResponses: (userData.bioPromptResponses
              ? userData.bioPromptResponses
              : prevData.bioPromptResponses || []
            ).filter(
              (p) => !(p.prompt?.toLowerCase() === 'bio' && !p.is_external)
            ),
            allPrompts: userData.bioPromptResponses
              ? userData.bioPromptResponses
              : prevData.allPrompts,
            userBio: userData.bioPromptResponses
              ? userData.bioPromptResponses.find(
                  (bio) =>
                    !bio.is_external && bio.prompt?.toLowerCase() === 'bio'
                )
              : prevData.userBio,
            drinkingHabit: userData.drinkingHabit ?? prevData.drinkingHabit,
            smokingHabit: userData.smokingHabit ?? prevData.smokingHabit,
            height: userData.height ?? prevData.height,
            religiousBelief:
              userData.religiousBelief ?? prevData.religiousBelief,
            languages: userData.languages ?? prevData.languages,
            hometown: userData.hometown ?? prevData.hometown,
            datingIntentions:
              userData.datingIntentions ?? prevData.datingIntentions,
            onboardingStatus:
              userData.onboardingStatus ?? prevData.onboardingStatus,
            profileCompletionPercentage:
              userData.profileCompletionPercentage ??
              prevData.profileCompletionPercentage,
            maxMatchDistance:
              userData.maxMatchDistance ?? prevData.maxMatchDistance,
            pauseStatus: userData.pauseStatus ?? prevData.pauseStatus,
            sunsign:
              userData.sunsign === null
                ? undefined
                : userData.sunsign ?? prevData.sunsign,
          };
        }
      );

      if (onMutate) {
        onMutate(userData);
      }

      return oldData;
    },
    onSuccess: (data, userData, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (prevData: UserProfile) => {
          return {
            ...prevData,
            flowName: data.flowName ?? prevData.flowName,
            profileCompletionPercentage: data.profileCompletionPercentage,
            reviewState: data.reviewState
              ? data.reviewState
              : prevData.reviewState,
            verificationState: data.verificationState
              ? data.verificationState
              : prevData.verificationState,
            isProfileVerified: data.isProfileVerified
              ? data.isProfileVerified
              : prevData.isProfileVerified,
          };
        }
      );

      // Invalidate to trigger re-fetch of user details query.
      // if (context?.isOnboardingComplete) {
      //   queryClient.invalidateQueries({
      //     queryKey: QueryKeyGenerator.SelfUser(),
      //   });
      // }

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

  return userDetailsMutation;
};

export default useUserDetailsMutation;
export type { UserData as UserDetailsMutationDataParam };
