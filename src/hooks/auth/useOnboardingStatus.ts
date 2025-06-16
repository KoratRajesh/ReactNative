import useAuth from './useAuth';

const useOnboardingStatus = () => {
  const isOnboardingComplete = useAuth(
    (auth) => auth.meta.isOnboardingComplete
  );
  const isWhitelistedUser = useAuth((auth) => auth.meta.isWhitelistedUser);
  return { isOnboardingComplete, isWhitelistedUser };
};

export default useOnboardingStatus;
