/**
 * Calculates the fetch match percentage based on the count and equation.
 * @param count The count value.
 * @param equation The equation array.
 * @returns The fetch match percentage.
 */
const getFetchMatchPercent = (count: number, equation: number[]) => {
  // For 5 + 7x

  if (count < equation[0]) {
    const percent = count / equation[0];
    return percent * 100;
  }

  const swipedMemesInRange = (count - equation[0]) % equation[1];
  const percent = swipedMemesInRange / equation[1];
  return percent * 100;
};

export default getFetchMatchPercent;
