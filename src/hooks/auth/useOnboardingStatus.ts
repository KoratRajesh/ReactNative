import useAuth from './useAuth';

const useOnboardingStatus = () => {
  const isOnboardingComplete = useAuth(
    (auth) => !!auth.meta.isOnboardingComplete
  );
  return { isOnboardingComplete };
};

export default useOnboardingStatus;
