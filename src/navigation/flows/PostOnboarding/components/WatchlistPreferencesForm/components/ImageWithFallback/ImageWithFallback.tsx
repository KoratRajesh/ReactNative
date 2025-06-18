import { useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';

const ImageWithFallback = ({
  fallbackImage,
  imagelUrl,
  resizeMode,
  cache,
  style,
}: Props) => {
  const [loadFailed, setLoadFailed] = useState(false);
  return (
    <FastImage
      resizeMode={resizeMode}
      source={loadFailed ? fallbackImage : { uri: imagelUrl, cache: cache }}
      style={style}
      onError={() => setLoadFailed(true)}
    />
  );
};

export default ImageWithFallback;
