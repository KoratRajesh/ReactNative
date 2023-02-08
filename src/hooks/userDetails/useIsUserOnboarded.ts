import useUserDetailsQuery from './useUserDetailsQuery';

import { primitiveStorage, UserInfoStorageKeys } from '@storage';

const useIsUserOnboarded = () => {
  const isOnboardingCompleteOldStatus = getIsOnboardedFromStorage();
  const { data: isOnboardingComplete } = useUserDetailsQuery({
    select: (userData) => userData.isOnboardingComplete,
    notifyOnChangeProps: ['data'],
  });

  return isOnboardingComplete ?? isOnboardingCompleteOldStatus;
};

const getIsOnboardedFromStorage = () => {
  if (primitiveStorage.contains(UserInfoStorageKeys.IsOnboardingComplete)) {
    return (
      primitiveStorage.getBoolean(UserInfoStorageKeys.IsOnboardingComplete) ??
      false
    );
  }

  return false;
};

export default useIsUserOnboarded;
