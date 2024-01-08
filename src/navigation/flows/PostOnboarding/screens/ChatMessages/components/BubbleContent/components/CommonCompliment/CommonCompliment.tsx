// Compliment View for Photos, Artists and WatchList

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import { Image } from 'react-native';

const CommonCompliment = ({ assetAspectRatio, url }: Props) => {
  return (
    <>
      <Image
        blurRadius={50}
        resizeMode="cover"
        source={{
          uri: url?.replace(
            '.mp4',
            '.webp' //* confitm the format with backend once
          ),
        }}
        style={[
          styles.complimentAsset,
          { aspectRatio: assetAspectRatio, position: 'absolute' },
        ]}
      />
      <FastImage
        resizeMode="contain"
        style={[styles.complimentAsset, { aspectRatio: assetAspectRatio }]}
        source={{
          uri: url?.replace(
            '.mp4',
            '.webp' //* confitm the format with backend once
          ),
        }}
      />
    </>
  );
};

export default CommonCompliment;
