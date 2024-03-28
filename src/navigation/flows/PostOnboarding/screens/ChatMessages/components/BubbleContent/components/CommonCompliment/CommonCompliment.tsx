// Compliment View for Photos, Artists and WatchList

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import { Image } from 'react-native';
import { Show } from '@components';

const CommonCompliment = ({ assetAspectRatio, url, isVideo }: Props) => {
  console.log(isVideo);
  return (
    <>
      <Image
        blurRadius={50}
        resizeMode="cover"
        source={{ uri: url }}
        style={[
          styles.complimentAsset,
          { aspectRatio: assetAspectRatio, position: 'absolute' },
        ]}
      />
      <FastImage
        resizeMode="contain"
        style={[styles.complimentAsset, { aspectRatio: assetAspectRatio }]}
        source={{
          uri: url,
        }}
      />
      <Show when={isVideo}>
        <FastImage
          source={require('@images/UGCFlow/MemePreview.webp')}
          style={styles.playIcon}
        />
      </Show>
    </>
  );
};

export default CommonCompliment;
