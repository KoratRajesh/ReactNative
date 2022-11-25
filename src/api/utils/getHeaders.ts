interface Args {
  authToken: string;
}

const getHeaders = ({ authToken }: Args) => {
  return { Authorization: authToken };
};

export { getHeaders };
