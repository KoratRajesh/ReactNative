import { useAuth } from '@hooks';

const useSignInStatus = () => {
  const token = useAuth((auth) => auth.token);
  return { isSignedIn: token !== null };
};

export { useSignInStatus };
