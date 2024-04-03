import FastImage from 'react-native-fast-image';

const preloadImage = (url: string, priority: 'high' | 'normal' | 'low') => {
  FastImage.preload([
    {
      uri: url,
      cache: 'immutable',
      priority,
    },
  ]);
};

const preloadImages = (urls: string[], priority: 'high' | 'normal' | 'low') => {
  FastImage.preload(
    urls.map((a) => {
      return {
        cache: 'immutable',
        priority,
        uri: a,
      };
    })
  );
};

export { preloadImage, preloadImages };
