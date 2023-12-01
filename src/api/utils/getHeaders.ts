interface Args {
  authToken?: string;
  media?: boolean;
}

const getHeaders = ({ authToken, media = false }: Args = {}) => {
  const headers: Record<string, string> = {
    'Content-Type': !media ? 'application/json' : 'multipart/form-data',
  };

  if (authToken) {
    headers['Authorization'] = authToken;
  }

  return headers;
};

export default getHeaders;
