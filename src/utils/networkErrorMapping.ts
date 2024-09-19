enum NetworkError {
  Logout = 'LOGOUT',
  Blacklisted = 'BLACKLISTED',
  Retry = 'RETRY',
  NoAction = 'NO_ACTION',
}

class NetworkErrorHandler {
  static ErrorCodeMapping = {
    401: NetworkError.Logout,
    403: NetworkError.Blacklisted,
    429: NetworkError.Retry,
    502: NetworkError.Retry,
    503: NetworkError.Retry,
    504: NetworkError.Retry,
  };
}

const getErrorForStatusCode = (status: number) => {
  switch (status) {
    case 401:
      return NetworkError.Logout;
    case 403:
      return NetworkError.Blacklisted;
    case 429:
      return NetworkError.Retry;
    case 499:
    case 502:
    case 503:
    case 504:
      return NetworkError.Retry;
    default:
      return NetworkError.NoAction;
  }
};

const retryCondition = (count: number, error: Error): boolean => {
  console.log('count', count);
  switch (error.message) {
    case NetworkError.NoAction:
      return false;
    case NetworkError.Retry:
      return count <= 2;
    case NetworkError.Blacklisted:
      return false;
    case NetworkError.Logout:
      return false;
  }
  return false;
};
const retryDelayCondition = (failureCount: number, error: Error): number => {
  if (failureCount <= 2) {
    if (error.cause && (error.cause as string).includes('retry-after')) {
      const retryTime = parseInt((error.cause as string).split('-')[2]);
      return retryTime * 1000;
    } else {
      return 1000 * 2 ** failureCount;
    }
  }
  return 1000;
};

export {
  NetworkError,
  getErrorForStatusCode,
  retryCondition,
  retryDelayCondition,
  NetworkErrorHandler,
};
