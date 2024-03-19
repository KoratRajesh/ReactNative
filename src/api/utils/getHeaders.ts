import { AnalyticsManager } from '@managers';

interface Args {
  authToken?: string;
  media?: boolean;
}

const getHeaders = ({ authToken, media }: Args = {}) => {
  const headers: Record<string, string> = {
    'Content-Type': !media ? 'application/json' : 'multipart/form-data',
    session_id: AnalyticsManager.sessionId ?? '',
  };

  if (authToken) {
    headers['Authorization'] = authToken;
  }

  return headers;
};

export default getHeaders;
