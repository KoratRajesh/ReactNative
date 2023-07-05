const getCanFetchMoreMatches = (count: number, equation: number[]) => {
  // For 5 + 7x
  const normalizedCount = count - equation[0];

  // If normalized count is negative, the whole condition evaluates to false.
  return normalizedCount >= 0 && !(normalizedCount % equation[1]);
};

export default getCanFetchMoreMatches;
