interface Args {
  authToken: string;
}

const getHeaders = ({ authToken }: Args) => {
  return {
    Authorization: authToken,
    'Content-Type': 'application/json',
  };
};

export default getHeaders;
