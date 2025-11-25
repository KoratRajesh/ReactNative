// import { VideoRef } from 'react-native-video';
import { useRef, useState } from 'react';
import { View, Image, Pressable, StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { AnimatedModal, RNVideo, RNVideoRef, Show } from '@components';
import { styles } from './styles';
import { Props } from './types';
import { Blurhash } from 'react-native-blurhash';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { MemeTaggingNavigationProp } from '../../types';

const UploadedTopMeme = ({ imageUrl, contentBlurhash, mediaType }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const isVideo = mediaType === 'video';
  const isFocused = useIsFocused();
  const rnvideoRef = useRef<RNVideoRef>(null);
  const videoRef = useRef<any>(null); // VideoRef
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
              pictureInPicture
              repeat
              loaderSize="small"
              paused={!isFocused}
              playInBackground={false}
              resizeMode="cover"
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
