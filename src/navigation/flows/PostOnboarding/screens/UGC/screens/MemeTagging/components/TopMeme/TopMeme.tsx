import { Video } from 'expo-av';
import { useRef, useState } from 'react';
import { Pressable, View, Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import {
  AnimatedModal,
  CrossIcon,
  type RNVideoRef,
  Show,
  RNVideo,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useMemeTaggingData } from '@hooks';

import type { CrossButtonProps, Props } from './types';
import { MemeTaggingNavigationProp } from '../../types';
import { styles } from './styles';

const TopMeme = ({ crossButtonPress, showCrossButton = true }: Props) => {
  const videoRef = useRef<Video>(null);
  const rnvideoRef = useRef<RNVideoRef>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { data } = useMemeTaggingData({});
  const navigation = useNavigation<MemeTaggingNavigationProp>();

  const isVideo = data?.currentMeme.local.mime === 'video/mp4';
  const isFocused = useIsFocused();
  const onPressItem = () => {
    if (!isVideo) {
      setIsModalVisible(true);
    } else {
      videoRef.current?.pauseAsync();
      const meme = {
        bookmark: true,
        id: 0,
        shareUrl: data?.currentMeme.local.path,
        type: 'video' as 'image' | 'video',
        url: data?.currentMeme.local.path,
        ugcMemeId: 0,
        screen: 'UGC meme tag Screen',
      };

      navigation.navigate('Shared', {
        screen: 'SingleMeme',
        params: {
          meme: meme,
        },
      });
    }
  };

  //TODO handle blur radius
  return (
    <>
      <View style={styles.memeContainer}>
        <Pressable onPress={onPressItem}>
          <Show
            when={data?.currentMeme.local.mime === 'video/mp4'}
            fallback={
              <>
                <Show when={data?.currentMeme.local.mime !== 'image/gif'}>
                  <Image
                    blurRadius={75}
                    resizeMode="cover"
                    source={{ uri: data?.currentMeme.local.path }}
                    style={[styles.topMeme, { position: 'absolute' }]}
                  />
                </Show>

                <FastImage
                  source={{ uri: data?.currentMeme.local.path }}
                  style={styles.topMeme}
                  resizeMode={
                    data?.currentMeme.local.mime !== 'image/gif'
                      ? 'contain'
                      : 'cover'
                  }
                />
              </>
            }
          >
            <RNVideo
              ref={rnvideoRef}
              muted
              pictureInPicture
              repeat
              loaderSize="small"
              paused={!isFocused}
              playInBackground={false}
              resizeMode="cover"
              source={{ uri: data?.currentMeme.local.path }}
              videoStyles={styles.topMeme}
            />
          </Show>
          <Show when={showCrossButton}>
            <CrossButton onPress={crossButtonPress} />
          </Show>
        </Pressable>
      </View>
      <Show when={isModalVisible}>
        <AnimatedModal
          showBlur
          statusBarTranslucent
          uri={data?.currentMeme.local.path ?? ''}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </>
  );
};

export default TopMeme;

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <Pressable style={styles.crossButton} onPress={onPress}>
      <CrossIcon color={colors.common.white} size={dimensions[3]} />
    </Pressable>
  );
};
