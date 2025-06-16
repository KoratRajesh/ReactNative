import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '@hooks';

import { checkHandleAvailable } from '@api';

type QueryData = {
  isValid: boolean;
  reason: string;
};

type BaseOptions = Omit<
  UseQueryOptions<QueryData, unknown, QueryData, string[]>,
  'queryKey' | 'queryFn' | 'select'
> & {
  query: string;
};

const useCheckHandleAvailability = ({
  query,
  enabled,
  onError,
  ...options
}: BaseOptions) => {
  const isHandleValid = (name: string) => {
    const regex = /^[a-zA-Z0-9_.]{5,20}$/;
    if (query.length > 20) {
      return {
        isValid: false,
        reason: 'Handle should be less than 20 characters',
      };
    }
    if (query.length < 5) {
      return {
        isValid: false,
        reason: 'Handle should be more than 5 characters',
      };
    }
    if (!regex.test(name)) {
      return {
        isValid: false,
        reason:
          'Only letters, numbers, underscores(_), full stops(.) are allowed',
      };
    } else {
      return {
        isValid: true,
        reason: '',
      };
    }
  };
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const communitiesQuery = useQuery({
    queryKey: QueryKeyGenerator.HandleNameAvailability(query),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      if (!isHandleValid(query).isValid) {
        return isHandleValid(query);
      } else {
        const data = await checkHandleAvailable({
          authToken,
          handleName: query,
        });
        if (data.isAvailable) {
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
    enabled: isSignedIn && query.length > 0 && enabled,
    staleTime: 5 * 1000 * 60,
    cacheTime: 5 * 1000 * 60,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch tags list'),
      });
    },
    ...options,
  });

  return communitiesQuery;
};

export default useCheckHandleAvailability;
