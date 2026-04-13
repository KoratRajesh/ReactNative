/* eslint-disable */
import { AnalyticsManager, EventEnum, PerformanceManager } from '@managers';
import { NetworkError, NetworkErrorHandler } from '@utils';
/* eslint-disable no-control-regex */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { StorageKeys, keychainStorage, primitiveStorage } from '@storage';
import axios, { AxiosHeaders, AxiosRequestConfig } from 'axios';

import Constants from 'expo-constants';
import CryptoJS from 'crypto-js';
import getClientSignature from './getClientSignature';
import getCommonHeaders from './getCommonHeaders';
import remoteConfig from '@react-native-firebase/remote-config';
import { rotateRefreshToken } from '@api';

const rotateRefreshTokenResponse = {
  lastRotateRefreshAuthToken: '',
  lastRotateRefreshAuthTokenExpiry: 0,
  lastRotateRefreshTokenETA: 0,
  lastRotateRefreshTime: new Date().toLocaleString(),
};
// Types
interface RefreshTokenResponse {
  authToken: string;
  authTokenExpiresIn: number;
  refreshToken: string;
}

interface PendingRequest {
  timestamp: number;
  shortId: string;
}

const axiosClient = axios.create({
  timeout: 30000,
});

const PRE_LOGIN_API_PATHS = [
  '/iam-svc/v1/auth/authorize',
  '/iam-svc/v1/auth/otp/send',
  '/iam-svc/v1/auth/otp/verify',
  '/v2/users/welcome',
  '/v2/users/welcome/appsflyer',
  '/v3/users/welcome',
  '/v2/auth/connected-accounts',
  '/v2/users/no-auth-force-update',
  '/v2/users/attribution/app-open',
  '/v1/auth/delete/connected-accounts',
  '/v1/auth/underage/email',
  '/v1/attribution/appsflyer/app/install',
  '/v1/attribution/appsflyer/app/open',
  '/v1/attribution/adjust/app/open',
];

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;
const TOKEN_REFRESH_BUFFER_MS = 60 * 1000; // 1 minute before expiry
const REQUEST_CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // Clean up requests older than 5 minutes
const MAX_RETRY_ATTEMPTS = 2; // Prevent infinite recursion

const handleLogout = () => {
  setTimeout(() => {
    primitiveStorage.set(StorageKeys.Is401Blocked, true);
  }, 1000);
  primitiveStorage.set(StorageKeys.Is401BlockedTimestamp, Date.now());
};

const getRefreshTokenClosure = () => {
  let runningPromise: Promise<RefreshTokenResponse> | null = null;
  return async (
    authToken: string,
    refreshToken: string
  ): Promise<RefreshTokenResponse> => {
    if (runningPromise) {
      return runningPromise;
    }

    runningPromise = (async () => {
      try {
        const isLoggedOut = primitiveStorage.getNumber(
          StorageKeys.Is401BlockedTimestamp
        );
        if (isLoggedOut !== undefined) {
          handleLogout();
          throw new Error('User is logged out');
        }

        let refreshTokenResponse = await rotateRefreshToken({
          authToken,
          refreshToken,
        });
        const tokenExpiryTime = refreshTokenResponse.authTokenExpiresIn
          ? Date.now() + refreshTokenResponse.authTokenExpiresIn * 1000
          : getDefaultExpiryTime();
        primitiveStorage.set(
          StorageKeys.AuthToken,
          refreshTokenResponse.authToken
        );
        primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, tokenExpiryTime);
        primitiveStorage.set(
          StorageKeys.RefreshToken,
          refreshTokenResponse.refreshToken
        );
        rotateRefreshTokenResponse.lastRotateRefreshAuthToken =
          refreshTokenResponse.authToken?.split('.')?.[1];
        rotateRefreshTokenResponse.lastRotateRefreshAuthTokenExpiry =
          tokenExpiryTime;
        rotateRefreshTokenResponse.lastRotateRefreshTokenETA =
          refreshTokenResponse.authTokenExpiresIn;
        rotateRefreshTokenResponse.lastRotateRefreshTime =
          new Date().toLocaleString();
        if (refreshTokenResponse.authTokenExpiresIn < 0) {
          console.log(
            'rotating refresh token again because of negative expiry'
          );
          const newAuthToken = primitiveStorage.getString(
            StorageKeys.AuthToken
          );
          const newRefreshToken = primitiveStorage.getString(
            StorageKeys.RefreshToken
          );
          refreshTokenResponse = await rotateRefreshToken({
            authToken: newAuthToken,
            refreshToken: newRefreshToken,
          });
          const tokenExpiryTime = refreshTokenResponse.authTokenExpiresIn
            ? Date.now() + refreshTokenResponse.authTokenExpiresIn * 1000
            : getDefaultExpiryTime();
          primitiveStorage.set(
            StorageKeys.AuthToken,
            refreshTokenResponse.authToken
          );
          primitiveStorage.set(
            StorageKeys.AuthTokenExpiryTime,
            tokenExpiryTime
          );
          primitiveStorage.set(
            StorageKeys.RefreshToken,
            refreshTokenResponse.refreshToken
          );
          rotateRefreshTokenResponse.lastRotateRefreshAuthToken =
            refreshTokenResponse.authToken?.split('.')?.[1];
          rotateRefreshTokenResponse.lastRotateRefreshAuthTokenExpiry =
            tokenExpiryTime;
          rotateRefreshTokenResponse.lastRotateRefreshTokenETA =
            refreshTokenResponse.authTokenExpiresIn;
          rotateRefreshTokenResponse.lastRotateRefreshTime =
            new Date().toLocaleString();
          return refreshTokenResponse;
        }
        return refreshTokenResponse;
      } catch (error) {
        throw error instanceof Error ? error : new Error(String(error));
      } finally {
        runningPromise = null;
      }
    })();

    return runningPromise;
  };
};

const fetchRefreshToken = getRefreshTokenClosure();
export { fetchRefreshToken };

const getDefaultExpiryTime = (): number => {
  const currentTimeMs = Date.now();
  const thirtyMinutesMs = 30 * 60 * 1000; // Fixed comment
  const futureTimeMs = currentTimeMs + thirtyMinutesMs;
  return futureTimeMs;
};

const checkIsFormData = (data: any): boolean => {
  return (
    data instanceof FormData ||
    (data &&
      typeof data === 'object' &&
      typeof (data as any).append === 'function')
  );
};

// Improved pending requests management with cleanup
const pendingRequests = new Map<string, PendingRequest>();

// Cleanup old pending requests periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, request] of pendingRequests.entries()) {
    if (now - request.timestamp > REQUEST_CLEANUP_INTERVAL_MS) {
      pendingRequests.delete(key);
    }
  }
}, REQUEST_CLEANUP_INTERVAL_MS);

const getRequestKey = (config: AxiosRequestConfig): string => {
  if (!config) {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ApiClientDuplicateRequest,
      eventName: 'no config found',
      properties: {
        config,
      },
    });
    return '';
  }

  const { url, method, data, params, headers } = config;
  const isFormData = checkIsFormData(data);
  const body = isFormData
    ? `FormData:${Date.now()}`
    : typeof data === 'string'
    ? data
    : JSON.stringify(data || {});
  const query =
    typeof params === 'string' ? params : JSON.stringify(params || {});

  return `${method?.toUpperCase()}:${url}:${body}:${query}:${
    headers?.Authorization || ''
  }`;
};

function generateShortDeterministicId(input: string, length = 10): string {
  const hash = CryptoJS.SHA256(input);
  return toBase62(hash, length);
}

const base62Chars =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function toBase62(wordArray: CryptoJS.lib.WordArray, length = 10): string {
  const hex = wordArray.toString(CryptoJS.enc.Hex);
  const bigint = BigInt('0x' + hex);
  let result = '';
  let value = bigint;

  while (value > 0n && result.length < length) {
    result = base62Chars[Number(value % 62n)] + result;
    value = value / 62n;
  }

  return result.padStart(length, '0');
}

const createRequestSignature = (
  config: AxiosRequestConfig,
  date: number
): string => {
  const url = new URL(config.url!, config.baseURL);
  const method = config.method?.toUpperCase() || 'GET';

  const sortedSearchParams = Array.from(url.searchParams.entries())
    .sort(([k1, v1], [k2, v2]) => {
      if (k1 === k2) {
        return v1.localeCompare(v2);
      }
      return k1.localeCompare(k2);
    })
    .map(
      ([key, value]) =>
        `${decodeURIComponent(key)}=${decodeURIComponent(value)}`
    )
    .join('&');

  let bodyString = '';
  const isFormData = checkIsFormData(config.data);
  if (config.data && !isFormData) {
    if (typeof config.data === 'string') {
      try {
        const parsedData = JSON.parse(config.data);
        const sortObject = (obj: any): any => {
          if (Array.isArray(obj)) {
            return obj.map(sortObject);
          } else if (obj && typeof obj === 'object') {
            return Object.keys(obj)
              .sort()
              .reduce((result: any, key) => {
                result[key] = sortObject(obj[key]);
                return result;
              }, {});
          }
          return obj;
        };
        bodyString = JSON.stringify(sortObject(parsedData));
      } catch {
        bodyString = config.data;
      }
    } else {
      bodyString = JSON.stringify(config.data);
    }
  }

  const convertToUnicode = (str: string): string => {
    return str.replace(/[^\u0000-\u007F]/g, (char) => {
      return '\\u' + char.codePointAt(0)?.toString(16).padStart(4, '0');
    });
  };

  const stringToSign = `${method}&${
    config.url?.split('?')[0] || ''
  }&${sortedSearchParams}&${bodyString === '{}' ? '' : bodyString}&${Math.floor(
    date / 1000
  )}&4fc6a4f3b1110317`;

  const hmac = CryptoJS.HmacSHA256(
    convertToUnicode(stringToSign),
    'b00b89993af92d1b1963177261649fff22f09f06e286bc4d3b0a89baf4fbe7ea'
  );

  return hmac.toString(CryptoJS.enc.Hex);
};

const ApiClient = async <TResponse>(
  path: RequestInfo,
  config?: RequestInit,
  apiOrigin?: string,
  retryCount: number = 0
): Promise<TResponse> => {
  let shortId = '';
  let authToken = primitiveStorage.getString(StorageKeys.AuthToken);
  let apiPath = '';
  try {
    if (retryCount > MAX_RETRY_ATTEMPTS) {
      throw new Error('Maximum retry attempts exceeded');
    }

    let baseUrl = API_ORIGIN;
    const remoteBaseUrl = remoteConfig()?.getString('baseUrl');
    if (remoteBaseUrl && remoteBaseUrl.includes('https://')) {
      baseUrl = remoteBaseUrl;
    }
    apiPath = `${apiOrigin ?? baseUrl}${path}`;

    const isPreLoginPath = PRE_LOGIN_API_PATHS.some((preLoginPath) =>
      apiPath.toString().includes(preLoginPath)
    );
    const has401Timestamp = primitiveStorage.getNumber(
      StorageKeys.Is401BlockedTimestamp
    );

    if ((!authToken && !isPreLoginPath) || !!has401Timestamp) {
      handleLogout();
      throw new Error('No access token available for authenticated endpoint');
    }

    // Create consistent request configuration for both signature and axios
    const requestConfig: AxiosRequestConfig = {
      url: apiPath,
      method: (config?.method as any) || 'GET',
      data: config?.body,
      params: '',
      headers: config?.headers as AxiosHeaders,
    };

    const requestKey = getRequestKey(requestConfig);
    shortId = generateShortDeterministicId(requestKey);

    // Atomic check and set for pending requests
    if (pendingRequests.has(shortId)) {
      const properties = {
        url: apiPath,
        method: config?.method,
        headers: config?.headers,
        data: config?.body,
        params: '',
        pendingRequests: Array.from(pendingRequests.keys()),
      };

      AnalyticsManager.logEvent({
        eventType: EventEnum.ApiClientDuplicateRequest,
        eventName: 'Duplicate API Request',
        properties,
      });

      throw new Error(`Duplicate request skipped: ${requestKey}`);
    }

    // Add to pending requests
    pendingRequests.set(shortId, {
      timestamp: Date.now(),
      shortId,
    });

    try {
      const date = Date.now();

      // Use the same data format for both signature and request
      let processedData: string | FormData | undefined;
      if (config?.body) {
        const isFormDataBody = checkIsFormData(config.body);
        if (isFormDataBody) {
          processedData = config.body as any; // Pass FormData as-is
          console.log('processed data', processedData);
        } else {
          processedData =
            typeof config.body === 'string'
              ? config.body
              : JSON.stringify(config.body);
        }
      }
      // let processedData: string | undefined;
      // if (config?.body) {
      //   processedData =
      //     typeof config.body === 'string'
      //       ? config.body
      //       : JSON.stringify(config.body);
      // }

      // Update request config with processed data
      const signatureConfig = {
        ...requestConfig,
        data: processedData,
      };

      const requestSignature = createRequestSignature(signatureConfig, date);
      const clientSignature = getClientSignature(date, requestSignature);
      const commonHeaders = await getCommonHeaders();

      const authTokenExpiryTime = primitiveStorage.getNumber(
        StorageKeys.AuthTokenExpiryTime
      );
      const refreshToken = primitiveStorage.getString(StorageKeys.RefreshToken);

      const headers = {
        ...(config?.headers || {}),
        Accept: 'application/json',
        ...commonHeaders,
        ClientSignature: clientSignature,
        Authorization: authToken || '',
      };
      // Remove Content-Type for FormData — axios sets it with the correct boundary
      const isFormDataFinal = checkIsFormData(config?.body);
      if (isFormDataFinal) {
        delete headers['content-type'];
        delete headers['Content-Type'];
        if (processedData instanceof FormData) {
          headers['Content-Type'] = 'multipart/form-data';
        }
      }

      // Handle token refresh with proper error handling
      if (
        authToken &&
        authTokenExpiryTime &&
        Date.now() > authTokenExpiryTime - TOKEN_REFRESH_BUFFER_MS &&
        !apiPath.includes('rotate-refresh-tokens')
      ) {
        try {
          const refreshTokenResponse = await fetchRefreshToken(
            authToken || '',
            refreshToken || ''
          );

          // Retry with incremented count
          pendingRequests.delete(shortId);
          authToken = refreshTokenResponse.authToken;
          headers.Authorization = refreshTokenResponse.authToken;
        } catch (error) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.RotateRefreshTokenFailed,
            eventName: 'Refresh Token Failed',
            properties: {
              error: error instanceof Error ? error.message : String(error),
            },
          });
          throw error instanceof Error ? error : new Error(String(error));
        }
      }
      const httpMethod = (signatureConfig.method?.toUpperCase() ||
        'GET') as any;
      // HTTP metric — captures latency/response code at network level
      const httpMetric = await PerformanceManager.startHttpMetric(
        apiPath,
        httpMethod
      );
      // Custom trace — userId attribute is filterable in Firebase console
      // under Performance → Custom traces → filter by attribute
      const apiTrace = await PerformanceManager.startTrace('api_request');
      const endpointPath = (path as string)
        .split('?')[0]
        .replace(/\/\d+/g, '/{id}'); // strip query + normalise numeric ids
      if (apiTrace) {
        apiTrace.putAttribute('method', httpMethod);
        apiTrace.putAttribute('endpoint', endpointPath.slice(0, 100));
      }
      let response;
      try {
        response = await axiosClient.request<TResponse>({
          url: apiPath,
          data: processedData,
          method: signatureConfig.method,
          headers: headers as any,
        });
        if (httpMetric) {
          httpMetric.setHttpResponseCode(response.status);
          await httpMetric.stop();
        }
        if (apiTrace) {
          apiTrace.putAttribute('status_code', String(response.status));
          apiTrace.putAttribute('result', 'success');
          const responseSize = response.data
            ? JSON.stringify(response.data).length
            : 0;
          const requestSize = processedData
            ? typeof processedData === 'string'
              ? processedData.length
              : 0
            : 0;
          PerformanceManager.putMetric(
            apiTrace,
            'response_size_bytes',
            responseSize
          );
          PerformanceManager.putMetric(
            apiTrace,
            'request_size_bytes',
            requestSize
          );
          PerformanceManager.putMetric(apiTrace, 'retry_count', retryCount);
          await apiTrace.stop();
        }
      } catch (axiosError) {
        const statusCode = (axiosError as any)?.response?.status;
        if (httpMetric) {
          if (statusCode) httpMetric.setHttpResponseCode(statusCode);
          await httpMetric.stop();
        }
        if (apiTrace) {
          if (statusCode)
            apiTrace.putAttribute('status_code', String(statusCode));
          apiTrace.putAttribute('result', 'error');
          PerformanceManager.putMetric(apiTrace, 'retry_count', retryCount);
          await apiTrace.stop();
        }
        throw axiosError;
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));

    if (axios.isAxiosError(error) && error.code === 'ECONNABORTED') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ApiFailed,
        eventName: 'request timed out',
        properties: {
          apiPath: apiPath,
          error: error,
        },
      });
    }
    // Axios errors have status in err.response.status, not err.status
    // Regular errors don't have a status property
    const statusCode = (err as any)?.response?.status ?? (err as any)?.status;
    if (parseInt(statusCode) === 498) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.GotInvalidToken,
        eventName: 'Invalid Token',
        properties: {
          ...rotateRefreshTokenResponse,
          time: new Date().toLocaleString(),
          authToken: authToken?.split('.')?.[1],
          apiPath: apiPath,
          currentAuthToken: primitiveStorage
            .getString(StorageKeys.AuthToken)
            ?.split('.')?.[1],
          authTokenExpiryTime: primitiveStorage.getNumber(
            StorageKeys.AuthTokenExpiryTime
          ),
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ApiFailed,
        eventName: 'api failed',
        properties: {
          apiPath: apiPath,
          statusCode: statusCode,
          errorResponse: err.response ? JSON.stringify(err.response) : '',
          error: JSON.stringify(err),
        },
      });
    }
    const errorCodeMapping =
      NetworkErrorHandler.ErrorCodeMapping[statusCode] ?? NetworkError.NoAction;
    error.message = errorCodeMapping;
    if (axios.isAxiosError(error) && error.code === 'ECONNABORTED') {
      error.message = NetworkError.Retry;
    }
    if (errorCodeMapping === NetworkError.Logout) {
      handleLogout();
    } else if (errorCodeMapping === NetworkError.Blacklisted) {
      await keychainStorage.setItemAsync(StorageKeys.IsBlacklisted, 'true');
      primitiveStorage.set(StorageKeys.IsAssasinBlocked, true);
    } else if (errorCodeMapping === NetworkError.RotateRefreshToken) {
      primitiveStorage.set(StorageKeys.RotateRefreshToken, true);
    }
    throw error;
  } finally {
    pendingRequests.delete(shortId);
  }
};

export default ApiClient;
