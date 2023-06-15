interface Args {
  authToken?: string;
}

const getHeaders = ({ authToken }: Args = {}) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (authToken) {
    headers['Authorization'] = authToken;
  }

  return headers;
};

export default getHeaders;
