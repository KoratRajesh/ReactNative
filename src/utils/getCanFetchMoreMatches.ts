const getCanFetchMoreMatches = (count: number) => {
  const normalizedCount = Math.max(count - 5, 0);
  return normalizedCount >= 0 && !(normalizedCount % 7);
};

export default getCanFetchMoreMatches;
