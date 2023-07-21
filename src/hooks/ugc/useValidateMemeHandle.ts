// searchHandleName
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { searchHandleName } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type BaseOptions = Omit<
  UseQueryOptions<
    { isValid: boolean; reason: string },
    unknown,
    { isValid: boolean; reason: string }
  >,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  query: string;
}

const useValidateMemeHandle = ({ query, onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const isHandleValid = (name: string) => {
    const regex = /^[a-z0-9_.]{3,30}$/;
    if (name.length > 30 || name.length < 3) {
      return {
        isValid: false,
        reason: 'Handle should be between 3 and 30 characters',
      };
    }
    if (!regex.test(name)) {
      return {
        isValid: false,
        reason:
          'Handle cannot contain special characters, uppercase characters or spaces',
      };
    } else {
      return {
        isValid: true,
        reason: '',
      };
    }
  };

  const validateMemeHandleQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcTagsSearch(query),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      if (!isHandleValid(query).isValid) {
        return isHandleValid(query);
      } else {
        const data = await searchHandleName({
          authToken,
          query,
          abortSignal: signal,
        });
        if (data) {
          return {
            isValid: true,
            reason: '',
          };
        } else {
          return {
            isValid: false,
            reason: 'This username is already taken',
          };
        }
      }
    },
    enabled: isSignedIn && query.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch tags list', { cause: error }),
      });
    },
    ...options,
  });

  return validateMemeHandleQuery;
};

export default useValidateMemeHandle;
