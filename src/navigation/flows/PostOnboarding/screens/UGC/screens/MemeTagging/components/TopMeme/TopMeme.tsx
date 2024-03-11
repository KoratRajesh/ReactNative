import { Video } from 'expo-av';
import { useRef, useState } from 'react';
import { Pressable, View, Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import {
  AnimatedModal,
  CrossIcon,
  IconButton,
  type RNVideoRef,
  Show,
  StyledText,
  RNVideo,
} from '@components';
import { colors, dimensions } from '@foundation';

import type { CrossButtonProps, Props } from './types';
import { MemeTaggingNavigationProp } from '../../types';
import { styles } from './styles';
import { useUgcTaggingHelpers } from '../../utils';

const TopMeme = ({ crossButtonPress, meme, identifier }: Props) => {
  const videoRef = useRef<Video>(null);
  const rnvideoRef = useRef<RNVideoRef>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const navigation = useNavigation<MemeTaggingNavigationProp>();
  const path = meme.local.path;
  const mime = meme.local.mime;
  const currentIndex = identifier;

  const { totalMemes } = useUgcTaggingHelpers();

  const isVideo = mime === 'video/mp4';
  const isFocused = useIsFocused();
  const onPressItem = () => {
    if (!isVideo) {
      setIsModalVisible(true);
    } else {
      videoRef.current?.pauseAsync();
      const meme = {
        bookmark: true,
        id: 0,
        shareUrl: path,
        type: 'video' as 'image' | 'video',
        url: path,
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
            when={mime === 'video/mp4'}
            fallback={
              <>
                <Show when={mime !== 'image/gif'}>
                  <Image
                    blurRadius={75}
                    resizeMode="cover"
                    source={{ uri: path }}
                    style={[styles.topMeme, { position: 'absolute' }]}
                  />
                </Show>

                <FastImage
                  resizeMode={mime !== 'image/gif' ? 'contain' : 'cover'}
                  source={{ uri: path }}
                  style={styles.topMeme}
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
              source={{ uri: path }}
              videoStyles={styles.topMeme}
            />
          </Show>
          <CrossButton onPress={crossButtonPress} />
        </Pressable>
        <StyledText style={styles.metaText} variant="b2-m">
          Meme {currentIndex + 1} of {totalMemes.length}
        </StyledText>
      </View>
      <Show when={isModalVisible}>
        <AnimatedModal
          showBlur
          uri={path ?? ''}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>
    </>
  );
};

export default TopMeme;

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<CrossIcon color={colors.white} size={dimensions[3]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};
