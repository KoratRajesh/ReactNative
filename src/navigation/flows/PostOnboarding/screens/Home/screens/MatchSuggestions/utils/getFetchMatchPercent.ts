const getFetchMatchPercent = (count: number) => {
  const swipedMemesInRange = Math.max(count - 5, 0) % 7;
  const percent = swipedMemesInRange / 7;
  return percent * 100;
};

export default getFetchMatchPercent;
