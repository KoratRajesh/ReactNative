const getFetchMatchPercent = (count: number, equation: number[]) => {
  // For 5 + 7x

  if (count < equation[0]) {
    console.log(count, equation);
    const percent = count / equation[0];
    return percent * 100;
  }

  const swipedMemesInRange = (count - equation[0]) % equation[1];
  const percent = swipedMemesInRange / equation[1];
  return percent * 100;
};

export default getFetchMatchPercent;
