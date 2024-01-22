import { useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { ResizeMode } from 'expo-av';
import FastImage from 'react-native-fast-image';

import { Show, VideoContent } from '@components';

import { Props } from './types';
import styles from './styles';

const SingleMeme = ({ item, itemWidth, itemGap }: Props) => {
  const isVideo = item.type === 'video';
  const imageStyles = {
    ...styles.image,
    width: itemWidth,
  };
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  return (
    <>
      <View style={[styles.item, { marginRight: itemGap, width: itemWidth }]}>
        <Image
          blurRadius={50}
          resizeMode="cover"
          source={{ uri: item.url }}
          style={[StyleSheet.absoluteFillObject, imageStyles]}
        />
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: item.url }}
              style={imageStyles}
            />
          }
        >
          <VideoContent
            isLooping
            shouldPlay
            resizeMode={ResizeMode.CONTAIN}
            source={{ uri: item.url }}
            style={imageStyles}
            onLoad={() => setIsMediaLoading(false)}
            onLoadStart={() => setIsMediaLoading(true)}
          />
        </Show>
      </View>
      <Show when={isMediaLoading}>
        <View style={styles.loaderWrapper}>
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Show>
    </>
  );
};

export default SingleMeme;
