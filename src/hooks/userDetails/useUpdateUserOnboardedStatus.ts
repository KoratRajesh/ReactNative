import { useCallback } from 'react';

import { useAuth } from '../auth';

import { primitiveStorage, StorageKeys } from '@storage';

const useUpdateUserOnboardedStatus = () => {
  const updateMeta = useAuth((auth) => auth.updateMeta);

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
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );

      updateMeta({ isOnboardingComplete });
    },
    [updateMeta]
  );

  return updateUserOnboardedStatus;
};

export default useUpdateUserOnboardedStatus;
