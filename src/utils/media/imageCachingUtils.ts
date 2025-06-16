import FastImage from '@d11/react-native-fast-image';

const preloadImage = (url: string, priority: 'high' | 'normal' | 'low') => {
  FastImage.preload([
    {
      uri: url,
      cache: 'web',
      priority,
    },
  ]);
};

const preloadImages = (urls: string[], priority: 'high' | 'normal' | 'low') => {
  FastImage.preload(
    urls.map((a) => {
      return {
        cache: 'web',
        priority,
        uri: a,
      };
    })
  );
};

export { preloadImage, preloadImages };
