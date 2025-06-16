const getGifId = (url: string) => {
  const urlFragments = url.split('-');
  const gifId = urlFragments[urlFragments.length - 1];

  return gifId;
};

export default getGifId;
