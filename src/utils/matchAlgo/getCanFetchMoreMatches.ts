const getCanFetchMoreMatches = (count: number, equation: string) => {
  if (equation === '5+7x') {
    // For 5 + 7x
    const normalizedCount = count - 5;

    // If normalized count is negative, the whole condition evaluates to false.
    return normalizedCount >= 0 && !(normalizedCount % 7);
  } else {
    // For 2x
    return !(count % 4);
  }
};

export default getCanFetchMoreMatches;
