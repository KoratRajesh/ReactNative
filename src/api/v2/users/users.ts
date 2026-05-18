import { Platform } from 'react-native';
import { fetcher, getHeaders } from '@api/utils';
const PATH_PREFIX = '/v2/users';

const getNoAuthForceUpdateVersion = async () => {
  const response = await fetcher<{
    data: {
      ios_version: string;
      header: string;
      more_text: string;
      android_version: string;
    };
  }>(`${PATH_PREFIX}/no-auth-force-update`, {
    method: 'GET',
  });

  return {
    version:
      Platform.OS === 'android'
        ? response.data.android_version
        : response.data.ios_version,
    header: response.data.header,
    more_text: response.data.more_text,
  };
};

const sendInstalledApps = async ({
  authToken,
  installedApps,
}: {
  authToken: string;
  installedApps: string[];
}) => {
  const body = { apps: installedApps };
  const response = await fetcher<{ apps: string[] }>(
    `${PATH_PREFIX}/app-installs`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(body),
    }
  );
  return response;
};

const ugcDiscontinueNotice = async ({ authToken }: { authToken: string }) => {
  const response = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/ugc-discontinue-notice`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

export { getNoAuthForceUpdateVersion, sendInstalledApps, ugcDiscontinueNotice };
