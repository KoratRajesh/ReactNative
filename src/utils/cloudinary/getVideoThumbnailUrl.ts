const getVideoThumbnailUrl = (videoUrl: string) => {
  const fragments = videoUrl.split('.');
  fragments[fragments.length - 1] = 'webp';

  return fragments.join('.');
};

export default getVideoThumbnailUrl;
