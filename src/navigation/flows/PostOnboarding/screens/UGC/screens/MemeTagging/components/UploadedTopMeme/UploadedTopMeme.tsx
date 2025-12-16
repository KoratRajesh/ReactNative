import { AnimatedModal, RNVideo, RNVideoRef, Show } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { VideoPlayer } from 'expo-video';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Blurhash } from 'react-native-blurhash';
import { MemeTaggingNavigationProp } from '../../types';
import { styles } from './styles';
import { Props } from './types';

const UploadedTopMeme = ({ imageUrl, contentBlurhash, mediaType }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const isVideo = mediaType === 'video';
  const isFocused = useIsFocused();
  const rnvideoRef = useRef<RNVideoRef>(null);
  const videoRef = useRef<VideoPlayer>(null);
  const navigation = useNavigation<MemeTaggingNavigationProp>();

  const onPress = () => {
    if (!isVideo) {
      setIsModalVisible(true);
    } else {
      videoRef.current?.pause();
      const meme = {
        bookmark: false,
        id: 0,
        shareUrl: imageUrl,
        type: 'video' as 'image' | 'video',
        url: imageUrl,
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

  return (
    <Pressable onPress={onPress}>
      <View style={styles.memeContainer}>
        <Show
          when={!isVideo}
          fallback={
            <RNVideo
              ref={rnvideoRef}
              muted
              repeat
              contentFit="cover"
              loaderSize="small"
              paused={!isFocused}
              source={{ uri: imageUrl }}
              videoStyles={styles.topMeme}
            />
          }
        >
          <>
            <Show
              when={!!contentBlurhash}
              fallback={
                <Blurhash
                  blurhash={contentBlurhash ?? ''}
                  style={StyleSheet.absoluteFillObject}
                />
              }
            >
              <Image
                blurRadius={75}
                resizeMode="cover"
                source={{ uri: imageUrl }}
                style={styles.tileCover}
              />
            </Show>
            <FastImage
              resizeMode="contain"
              source={{ uri: imageUrl }}
              style={styles.topMeme}
            />
          </>
        </Show>
      </View>
      <Show when={isModalVisible}>
        <AnimatedModal
          showBlur
          statusBarTranslucent
          uri={imageUrl}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </Pressable>
  );
};

export default UploadedTopMeme;
