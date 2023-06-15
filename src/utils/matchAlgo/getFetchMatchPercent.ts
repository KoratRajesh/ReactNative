const getFetchMatchPercent = (count: number, equation: string) => {
  if (equation === '5+7x') {
    // For 5 + 7x

    if (count < 5) {
      const percent = count / 5;
      return percent * 100;
    }

    const swipedMemesInRange = (count - 5) % 7;
    const percent = swipedMemesInRange / 7;
    return percent * 100;
  } else {
    // For 4x
    return ((count % 4) / 4) * 100;
  }
};

export default getFetchMatchPercent;
