import { Pressable, View, Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  CrossIcon,
  IconButton,
  Show,
  StyledText,
  VideoContent,
} from '@components';
import { colors, dimensions } from '@foundation';
import type { CrossButtonProps } from './types';
import { styles } from './styles';
import { ResizeMode, Video } from 'expo-av';
import { useMemo, useRef } from 'react';
import { useMemeTaggingData } from '@hooks';

const TopMeme = () => {
  const videoRef = useRef<Video>(null);

  const { data } = useMemeTaggingData({});

  const currentIndex = useMemo(() => {
    if (!data) return 0;

    return data.ugcMemes.findIndex(
      (item) => item.uuid === data.currentMeme.uuid
    );
  }, [data]);

  // if (!data) {
  //   return <View />;
  // }

  //TODO handle blur radius
  return (
    <View style={styles.memeContainer}>
      <Pressable onPress={() => console.log('image press')}>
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
          <VideoContent
            ref={videoRef}
            isLooping
            shouldPlay
            isMuted={!!true}
            resizeMode={ResizeMode.COVER}
            source={{ uri: data?.currentMeme.local.path ?? '' }}
            style={styles.topMeme}
          />
        </Show>
        <CrossButton onPress={() => console.log('remove meme')} />
      </Pressable>
      <StyledText style={styles.metaText} variant="b2-m">
        Meme {currentIndex + 1} of {data?.ugcMemes.length}
      </StyledText>
    </View>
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
