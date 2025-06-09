// import { AnalyticsManager, EventEnum } from '@managers';
// /* eslint-disable no-control-regex */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { NetworkError, NetworkErrorHandler } from '@utils';
// import { StorageKeys, keychainStorage, primitiveStorage } from '@storage';
// import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

import ApiClient from './ApiClient';

// import Constants from 'expo-constants';
// import CryptoJS from 'crypto-js';
// import getClientSignature from './getClientSignature';
// import getCommonHeaders from './getCommonHeaders';
// import remoteConfig from '@react-native-firebase/remote-config';
// import { rotateRefreshToken } from '@api';

// const PRE_LOGIN_API_PATHS = [
//   '/iam-svc/v1/auth/authorize',
//   '/iam-svc/v1/auth/otp/send',
//   '/iam-svc/v1/auth/otp/verify',
//   '/v2/users/welcome',
//   '/v2/users/welcome/appsflyer',
//   '/v3/users/welcome',
//   '/v2/auth/connected-accounts',
//   '/v2/users/no-auth-force-update',
//   '/v2/users/attribution/app-open',
//   '/v1/auth/delete/connected-accounts',
//   '/v1/auth/underage/email',
//   '/v1/attribution/appsflyer/app/install',
//   '/v1/attribution/appsflyer/app/open',
//   '/v1/attribution/adjust/app/open',
// ];
// const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;
// const handleLogout = () => {
//   setTimeout(() => {
//     primitiveStorage.set(StorageKeys.Is401Blocked, true);
//   }, 1000);
//   primitiveStorage.set(StorageKeys.Is401BlockedTimestamp, Date.now());
// };

// const base62Chars =
//   '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

// function toBase62(wordArray: CryptoJS.lib.WordArray, length = 10): string {
//   const hex = wordArray.toString(CryptoJS.enc.Hex);
//   const bigint = BigInt('0x' + hex);
//   let result = '';
//   let value = bigint;

//   while (value > 0n && result.length < length) {
//     result = base62Chars[Number(value % 62n)] + result;
//     value = value / 62n;
//   }

//   return result.padStart(length, '0');
// }
// function generateShortDeterministicId(input: string, length = 10): string {
//   const hash = CryptoJS.SHA256(input);
//   return toBase62(hash, length);
// }
// const refreshExpiredTokenClosure = () => {
//   let isCalled = false;
//   let runningPromise:
//     | Promise<{
//         authToken: string;
//         authTokenExpiresIn: number;
//         refreshToken: string;
//       }>
//     | undefined;

//   const retry = async (
//     fn: () => Promise<{
//       authToken: string;
//       authTokenExpiresIn: number;
//       refreshToken: string;
//     }>,
//     retriesLeft: number,
//     interval: number
//   ) => {
//     try {
//       return await fn();
//     } catch (error: any) {
//       const isLoggedOut = primitiveStorage.getNumber(
//         StorageKeys.Is401BlockedTimestamp
//       );
//       if (isLoggedOut != undefined || retriesLeft === 0) {
//         throw error;
//       }

//       await new Promise((resolve) => setTimeout(resolve, interval));
//       return retry(fn, retriesLeft - 1, interval * 2);
//     }
//   };

//   return async () => {
//     if (isCalled) return runningPromise;
//     isCalled = true;
//     try {
//       runningPromise = retry(
//         async () => {
//           const currentAuthToken =
//             primitiveStorage.getString(StorageKeys.AuthToken) || '';
//           const currentRefreshToken =
//             primitiveStorage.getString(StorageKeys.RefreshToken) || '';

//           if (!currentRefreshToken) {
//             handleLogout();
//             throw new Error('Empty refresh token — cannot refresh auth.');
//           }
//           const response = await rotateRefreshToken({
//             authToken: currentAuthToken,
//             refreshToken: currentRefreshToken,
//           });
//           return response;
//         },
//         5,
//         1000
//       );

//       const result = await runningPromise;
//       return result;
//     } finally {
//       isCalled = false;
//       runningPromise = undefined;
//     }
//   };
// };

// const refreshExpiredToken = refreshExpiredTokenClosure();

// const createRequestSignature = (
//   config: AxiosRequestConfig,
//   date: number
// ): string => {
//   const url = new URL(config.url!, config.baseURL);
//   const method = config.method?.toUpperCase() || 'GET';

//   // Sort query parameters
//   const sortedSearchParams = Array.from(url.searchParams.entries())
//     .sort(([a], [b]) => a.localeCompare(b))
//     .map(
//       ([key, value]) =>
//         `${decodeURIComponent(key)}=${decodeURIComponent(value)}`
//     )
//     .join('&');

//   // Sort and stringify body data
//   let bodyString = '';
//   if (config.data && typeof config.data === 'string') {
//     const sortObject = (obj: any): any => {
//       if (Array.isArray(obj)) {
//         return obj.map(sortObject);
//       } else if (obj && typeof obj === 'object') {
//         return Object.keys(obj)
//           .sort()
//           .reduce((result: any, key) => {
//             result[key] = sortObject(obj[key]);
//             return result;
//           }, {});
//       }
//       return obj;
//     };
//     bodyString = JSON.stringify(sortObject(JSON.parse(config.data)));
//   }
//   const convertToUnicode = (str: string): string => {
//     return str.replace(/[^\u0000-\u007F]/g, (char) => {
//       return '\\u' + char.codePointAt(0)?.toString(16).padStart(4, '0');
//     });
//   };
//   // Combine all elements into a single string
//   const stringToSign = `${method}&${
//     config.url?.split('?')[0] || ''
//   }&${sortedSearchParams}&${bodyString === '{}' ? '' : bodyString}&${Math.floor(
//     date / 1000
//   )}&4fc6a4f3b1110317`;

//   const hmac = CryptoJS.HmacSHA256(
//     convertToUnicode(stringToSign),
//     'b00b89993af92d1b1963177261649fff22f09f06e286bc4d3b0a89baf4fbe7ea'
//   );

//   const finalSignature = hmac.toString(CryptoJS.enc.Hex);
//   return finalSignature;
// };

// const createAxiosClient = (): AxiosInstance => {
//   const axiosInstance = axios.create({
//     timeout: 30000,
//   });
//   const pendingRequests = new Map<string, boolean>();

//   const getRequestKey = (config: AxiosRequestConfig): string => {
//     if (!config) {
//       AnalyticsManager.logEvent({
//         eventType: EventEnum.ApiClientDuplicateRequest,
//         eventName: 'no config found',
//         properties: {
//           config,
//         },
//       });
//       return '';
//     }
//     const { url, method, data, params, headers } = config;
//     const body = typeof data === 'string' ? data : JSON.stringify(data || {});
//     const query =
//       typeof params === 'string' ? params : JSON.stringify(params || {});
//     return `${method?.toUpperCase()}:${url}:${body}:${query}:${
//       headers?.Authorization || ''
//     }`;
//   };

//   axiosInstance.interceptors.request.use(async (config) => {
//     const requestKey = getRequestKey(config);
//     const shortId = generateShortDeterministicId(requestKey);

//     if (pendingRequests.has(shortId)) {
//       const properties: Record<string, unknown> = {
//         url: config.url ?? config.baseURL,
//         method: config.method,
//         headers: config.headers,
//         data: config.data,
//         params: config.params,
//         pendingRequests: pendingRequests.keys().map((a) => a),
//       };
//       AnalyticsManager.logEvent({
//         eventType: EventEnum.ApiClientDuplicateRequest,
//         eventName: 'Duplicate API Request',
//         properties,
//       });
//       throw new axios.Cancel(`Duplicate request skipped: ${requestKey}`);
//     }

//     pendingRequests.set(shortId, true);

//     const date = Date.now();
//     const requestSignature = createRequestSignature(config, date);
//     const clientSignature = getClientSignature(date, requestSignature);
//     const commonHeaders = getCommonHeaders();
//     const authToken = primitiveStorage.getString(StorageKeys.AuthToken);
//     const authTokenExpiryTime = primitiveStorage.getNumber(
//       StorageKeys.AuthTokenExpiryTime
//     );

//     const headers = {
//       ...config.headers,
//       Accept: 'application/json',
//       ...commonHeaders,
//       ClientSignature: clientSignature,
//     };

//     if (!authTokenExpiryTime) {
//       config.headers = headers;
//       return config;
//     }

//     if (
//       authToken &&
//       authTokenExpiryTime &&
//       Date.now() > authTokenExpiryTime - 60 * 1000
//     ) {
//       if (config.url?.includes('rotate')) {
//         config.headers = headers;
//         return config;
//       }
//       const authTokenResponse = await refreshExpiredToken();
//       if (!authTokenResponse) {
//         return config;
//       }
//       primitiveStorage.set(StorageKeys.AuthToken, authTokenResponse.authToken);
//       primitiveStorage.set(
//         StorageKeys.AuthTokenExpiryTime,
//         Date.now() + authTokenResponse.authTokenExpiresIn * 1000
//       );
//       primitiveStorage.set(
//         StorageKeys.RefreshToken,
//         authTokenResponse.refreshToken
//       );
//       headers.Authorization = `${authTokenResponse.authToken}`;
//     }
//     config.headers = headers;
//     return config;
//   });

//   axiosInstance.interceptors.response.use(
//     (response) => {
//       const requestKey = getRequestKey(response.config);
//       const shortId = generateShortDeterministicId(requestKey);
//       pendingRequests.delete(shortId);
//       return response;
//     },

//     async (error) => {
//       const originalRequest = error.config;
//       if (!originalRequest) {
//         AnalyticsManager.logEvent({
//           eventType: EventEnum.ApiClientDuplicateRequest,
//           eventName: 'No config found in error',
//           properties: {
//             error: error,
//           },
//         });
//         return;
//       }
//       const requestKey = getRequestKey(originalRequest);
//       const shortId = generateShortDeterministicId(requestKey);
//       pendingRequests.delete(shortId);
//       if (
//         error.response?.status === 498 &&
//         !originalRequest.url?.includes('rotate')
//       ) {
//         const authTokenResponse = await refreshExpiredToken();
//         if (!authTokenResponse) {
//           const errorCodeMapping =
//             NetworkErrorHandler.ErrorCodeMapping[error.response.status] ??
//             NetworkError.NoAction;
//           const extraInfo = {};

//           const responseHeaders = error.response.headers ?? {};
//           if ('retry-after' in responseHeaders) {
//             extraInfo[
//               'cause'
//             ] = `retry-after-${responseHeaders['retry-after']}`;
//           }
//           if (errorCodeMapping === NetworkError.Logout) {
//             handleLogout();
//           } else if (errorCodeMapping === NetworkError.Blacklisted) {
//             await keychainStorage.setItemAsync(
//               StorageKeys.IsBlacklisted,
//               'true'
//             );
//             primitiveStorage.set(StorageKeys.IsAssasinBlocked, true);
//           } else if (errorCodeMapping === NetworkError.RotateRefreshToken) {
//             primitiveStorage.set(StorageKeys.RotateRefreshToken, true);
//           }
//           const readableLlogs = JSON.stringify(error.response.data, null, 2);

//           throw new Error(readableLlogs, extraInfo);
//         }
//         primitiveStorage.set(
//           StorageKeys.AuthToken,
//           authTokenResponse.authToken
//         );
//         primitiveStorage.set(
//           StorageKeys.AuthTokenExpiryTime,
//           Date.now() + authTokenResponse.authTokenExpiresIn * 1000
//         );
//         primitiveStorage.set(
//           StorageKeys.RefreshToken,
//           authTokenResponse.refreshToken
//         );
//         originalRequest.headers[
//           'Authorization'
//         ] = `${authTokenResponse?.authToken}`;
//         return axiosInstance(originalRequest);
//       }

//       const errorCodeMapping =
//         NetworkErrorHandler.ErrorCodeMapping[error.response.status] ??
//         NetworkError.NoAction;
//       const extraInfo = {};

//       const responseHeaders = error.response.headers ?? {};
//       if ('retry-after' in responseHeaders) {
//         extraInfo['cause'] = `retry-after-${responseHeaders['retry-after']}`;
//       }
//       if (errorCodeMapping === NetworkError.Logout) {
//         handleLogout();
//       } else if (errorCodeMapping === NetworkError.Blacklisted) {
//         await keychainStorage.setItemAsync(StorageKeys.IsBlacklisted, 'true');
//         primitiveStorage.set(StorageKeys.IsAssasinBlocked, true);
//       } else if (errorCodeMapping === NetworkError.RotateRefreshToken) {
//         primitiveStorage.set(StorageKeys.RotateRefreshToken, true);
//       }
//       const readableLlogs = JSON.stringify(error.response.data, null, 2);

//       throw new Error(readableLlogs, extraInfo);
//     }
//   );

//   return axiosInstance;
// };
// const axiosClient = createAxiosClient();

// const fetcher = async <TResponse>(
//   path: RequestInfo,
//   config?: RequestInit,
//   apiOrigin?: string
// ) => {
//   let baseUrl = API_ORIGIN;
//   try {
//     baseUrl = remoteConfig().getString('baseUrl');
//   } catch (e) {
//     console.log('Remote config failed', 'error', { error: e });
//   }
//   if (baseUrl === '' || !baseUrl || !baseUrl.includes('https://')) {
//     baseUrl = API_ORIGIN;
//   }
//   const apiPath = `${apiOrigin ?? baseUrl}${path}`;

//   const authToken = primitiveStorage.getString(StorageKeys.AuthToken);
//   const isPreLoginPath = PRE_LOGIN_API_PATHS.some((preLoginPath) =>
//     apiPath.toString().includes(preLoginPath)
//   );
//   const has401Timestamp = primitiveStorage.getNumber(
//     StorageKeys.Is401BlockedTimestamp
//   );

//   if ((!authToken && !isPreLoginPath) || !!has401Timestamp) {
//     handleLogout();

//     throw new Error('No access token available for authenticated endpoint');
//   }

//   const response = await axiosClient.request<TResponse>({
//     url: apiPath,
//     data: config?.body,
//     method: config?.method,
//     headers: {
//       Authorization: `${primitiveStorage.getString(StorageKeys.AuthToken)}`,
//     },
//   });
//   const responseHeaders = response.headers ?? {};
//   const parsedResponse = response.data;

//   const statusCode = !response ? 503 : response.status;
//   const extraInfo = {};
//   if (response.status === 200) return parsedResponse as TResponse;

//   if ('retry-after' in responseHeaders) {
//     extraInfo['cause'] = `retry-after-${responseHeaders['retry-after']}`;
//   }
//   const errorCodeMapping =
//     NetworkErrorHandler.ErrorCodeMapping[statusCode] ?? NetworkError.NoAction;

//   if (errorCodeMapping === NetworkError.Logout) {
//     handleLogout();
//   } else if (errorCodeMapping === NetworkError.Blacklisted) {
//     await keychainStorage.setItemAsync(StorageKeys.IsBlacklisted, 'true');
//     primitiveStorage.set(StorageKeys.IsAssasinBlocked, true);
//   } else if (errorCodeMapping === NetworkError.RotateRefreshToken) {
//     primitiveStorage.set(StorageKeys.RotateRefreshToken, true);
//   }
//   const readableLlogs = JSON.stringify(parsedResponse, null, 2);
//   throw new Error(readableLlogs, extraInfo);
// };

export default ApiClient;
