import { useCallback } from 'react';

import { useQueryClient } from '@providers';

import { primitiveStorage, UserInfoStorageKeys } from '@storage';
import { QueryKeyGenerator } from '@utils';

import { UserProfile } from '@types';

const useUpdateUserOnboardedStatus = () => {
  const queryClient = useQueryClient();

  /**
   * This function was wrapped in a callback only because the returned function was
   * supposed to be used inside an effect (useEffect). Whether it was really necessary (
   * if there are any performance gains or re-running that effect is absolutely
   * undesirable) was not evaluated at the time of writing and needs to be done.
   *
   * TODO: Evaluate the above.
   */
  const updateUserOnboardedStatus = useCallback(
    (isOnboardingComplete: boolean) => {
      primitiveStorage.set(
        UserInfoStorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );

      queryClient.setQueryData<Partial<UserProfile>>(
        QueryKeyGenerator.SelfUser(),
        (data = {}) => {
          return {
            ...data,
            isOnboardingComplete,
          };
        }
      );
    },
    [queryClient]
  );

  return updateUserOnboardedStatus;
};

export default useUpdateUserOnboardedStatus;
