import useAuth from './useAuth';

const useSignInStatus = () => {
  const isSignedIn = useAuth((auth) => auth.token !== null);
  return { isSignedIn };
};

export default useSignInStatus;
