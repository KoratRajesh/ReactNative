const getFetchMatchPercent = (count: number) => {
  const swipedMemesInRange = (count - 5) % 7;
  const percent = swipedMemesInRange / 7;
  return percent * 100;
};

export default getFetchMatchPercent;
