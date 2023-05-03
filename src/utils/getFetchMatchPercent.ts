const getFetchMatchPercent = (count: number) => {
  if (count < 5) {
    const percent = count / 5;
    return percent * 100;
  }

  const swipedMemesInRange = (count - 5) % 7;
  const percent = swipedMemesInRange / 7;
  return percent * 100;
};

export default getFetchMatchPercent;
