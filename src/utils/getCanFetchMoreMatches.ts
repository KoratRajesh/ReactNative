const getCanFetchMoreMatches = (count: number) => {
  const normalizedCount = count - 5;
  return normalizedCount >= 0 && !(normalizedCount % 7);
};

export default getCanFetchMoreMatches;
