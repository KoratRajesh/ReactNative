import * as Types from './types';

import { fetcher, getHeaders } from '../../utils';
import {
  transformBingelist,
  transformInitData,
  transformPublicInitData,
  transformReportReasons,
} from './utils';

const PATH_PREFIX = '/app';

/**
 * Retrieves the app assets from the server.
 *
 * @param {Types.BasePayload} options - The options for retrieving the app assets.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @return {Promise<Types.AppAssetsResponse>} The app assets retrieved from the server.
 */
const getAppAssets = async ({ authToken }) => {
  const { data } = await fetcher<Types.AppAssetsResponse>(
    `/v2${PATH_PREFIX}/assets`,
    { headers: getHeaders({ authToken }) }
  );
  return data;
};

/**
 * Retrieves the report reasons from the server.
 *
 * @param {Types.BasePayload} options - The options for retrieving the report reasons.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @return {Promise<Types.ReportReasonsResponse>} The report reasons retrieved from the server.
 */
const getReportReasons = async ({ authToken }: Types.BasePayload) => {
  const { data } = await fetcher<Types.ReportReasonsResponse>(
    `${PATH_PREFIX}/config/report-profile`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return transformReportReasons(data);
};

/**
 * Retrieves initialization data from the server.
 *
 * @param {GetInitPayload} options - The options for retrieving the initialization data.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @return {Promise<InitResponse>} The initialization data retrieved from the server.
 */
const getInitData = async ({ authToken }: Types.BasePayload) => {
  const { data } = await fetcher<Types.InitResponse>(`${PATH_PREFIX}/config`, {
    headers: getHeaders({ authToken }),
  });

  return transformInitData(data);
};

/**
 * Retrieves public initialization data from the server.
 *
 * @param {GetInitPayload} options - The options for retrieving the initialization data.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @return {Promise<Types.PublicInitResponse>} The initialization data retrieved from the server.
 */
const getPublicInitData = async () => {
  const { data } = await fetcher<Types.PublicInitResponse>(
    `${PATH_PREFIX}/config/public`
  );

  return transformPublicInitData(data);
};

/**
 * Retrieves public initialization data from the server.
 *
 * @param {BasePayload} options - The options for retrieving the initialization data.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @return {Promise<Types.PublicInitResponse>} The initialization data retrieved from the server.
 */
const getBingelistsData = async ({ authToken }: Types.BasePayload) => {
  const { data } = await fetcher<Types.BingelistsResponse>(
    `${PATH_PREFIX}/bingelist`,
    {
      headers: getHeaders({ authToken }),
    }
  );

  return data.map((item) => transformBingelist(item));
};

/**
 * Updates the initialization data on the server.
 *
 * @param {UpdateInitPayload} options - The options for updating the initialization data.
 * @param {string} options.authToken - The authentication token for accessing the server.
 * @param {Partial<UserAppConfig>} options.payload - The payload containing the updated user app configuration.
 * @param {Partial<UserAppConfig>} options.updated_data - The data that has been updated.
 * @return {Promise<PostInitResponse>} The response from the server after updating the initialization data.
 */
const updateInitData = async ({
  authToken,
  payload,
  updated_data,
}: Types.UpdateInitPayload) => {
  const data = await fetcher<Types.PostInitResponse>(`${PATH_PREFIX}/config`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({ user_app_config: payload, updated_data }),
  });
  return data;
};

const getServerTimestamp = async () => {
  const { data } = await fetcher<{
    data: {
      current_time_ms: number;
    };
  }>(`${PATH_PREFIX}/current-time`);
  return data.current_time_ms;
};

export {
  getInitData,
  updateInitData,
  getAppAssets,
  getReportReasons,
  getPublicInitData,
  getBingelistsData,
  getServerTimestamp,
};
