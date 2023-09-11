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
import type { CrossButtonProps, Props } from './types';
import { styles } from './styles';
import { ResizeMode, Video } from 'expo-av';
import { useRef } from 'react';

const TopMeme = ({
  currentIndex,
  currentMeme,
  onPressRemove,
  onImagePress,
  totalMemes,
}: Props) => {
  const videoRef = useRef<Video>(null);
  //TODO handle blur radius
  return (
    <View style={styles.memeContainer}>
      <Pressable onPress={onImagePress}>
        <Show
          when={currentMeme.local.mime === 'video/mp4'}
          fallback={
            <>
              <Show when={currentMeme.local.mime !== 'image/gif'}>
                <Image
                  blurRadius={75}
                  resizeMode="cover"
                  source={{ uri: currentMeme.local.path }}
                  style={[styles.topMeme, { position: 'absolute' }]}
                />
              </Show>

              <FastImage
                source={{ uri: currentMeme.local.path }}
                style={styles.topMeme}
                resizeMode={
                  currentMeme.local.mime !== 'image/gif' ? 'contain' : 'cover'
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
            source={{ uri: currentMeme.local.path }}
            style={styles.topMeme}
          />
        </Show>
        <CrossButton onPress={onPressRemove} />
      </Pressable>
      <StyledText style={styles.metaText} variant="b2-m">
        Meme {currentIndex + 1} of {totalMemes}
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
