// TODO: Replace this URL parsing mechanism with Giphy SDK's media renderer.
const convertGiphyUrlToMediaUrl = (url: string) => {
  const contentUrlFragments = url.split('-');
  const parsedUrl = `https://media0.giphy.com/media/${
    contentUrlFragments[contentUrlFragments.length - 1]
  }/giphy.gif`;

  return parsedUrl;
};

export default convertGiphyUrlToMediaUrl;
