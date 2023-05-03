const getCanFetchMoreMatches = (count: number) => {
  const normalizedCount = count - 5;

  // If normalized count is negative, the whole condition evaluates to false.
  return normalizedCount >= 0 && !(normalizedCount % 7);
};

export default getCanFetchMoreMatches;
