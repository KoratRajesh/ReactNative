import { useAuth } from './auth';

const useImageHeaders = () => {
  const authToken = useAuth((auth) => auth.token);

  return {
    Authorization: authToken ?? '',
  };
};

export default useImageHeaders;
