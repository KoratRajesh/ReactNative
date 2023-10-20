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

  const { data: selectedMemes } = useMemeTaggingData({
    select: (data) => data.ugcMemes,
  });
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });

  const currentIndex = useMemo(() => {
    if (!selectedMemes || !currentMeme) return 0;

    return selectedMemes.findIndex((item) => item.uuid === currentMeme.uuid);
  }, [currentMeme, selectedMemes]);

  //TODO handle blur radius
  return (
    <View style={styles.memeContainer}>
      <Pressable onPress={() => console.log('image press')}>
        <Show
          when={currentMeme?.local.mime === 'video/mp4'}
          fallback={
            <>
              <Show when={currentMeme?.local.mime !== 'image/gif'}>
                <Image
                  blurRadius={75}
                  resizeMode="cover"
                  source={{ uri: currentMeme?.local.path }}
                  style={[styles.topMeme, { position: 'absolute' }]}
                />
              </Show>

              <FastImage
                source={{ uri: currentMeme?.local.path }}
                style={styles.topMeme}
                resizeMode={
                  currentMeme?.local.mime !== 'image/gif' ? 'contain' : 'cover'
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
            source={{ uri: currentMeme?.local.path ?? '' }}
            style={styles.topMeme}
          />
        </Show>
        <CrossButton onPress={() => console.log('remove meme')} />
      </Pressable>
      <StyledText style={styles.metaText} variant="b2-m">
        Meme {currentIndex + 1} of {selectedMemes?.length}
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
