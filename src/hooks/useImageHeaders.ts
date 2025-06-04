import { useAuth } from './auth';

const useImageHeaders = () => {
  const authToken = useAuth((auth) => auth.token);
  return '';
  return {
    Authorization: authToken ?? '',
  };
};

export default useImageHeaders;
