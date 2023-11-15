import { Animated, Image, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { colors, dimensions } from '@foundation';
import { Show, StyledText, VideoContent } from '@components';

import { Props } from './types';
import styles from './styles';
import AvatarList from '../AvatarList';
import PlatformSection from '../PlatformSection';
import { ResizeMode } from 'expo-av';
import { useState } from 'react';

const RelateCard = ({ memeInfo, onSharePress }: Props) => {
  const [shouldPlay, setShouldPlay] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);

  return (
    <View style={styles.wrapper}>
      <Pressable
        onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
        onPress={() => setShouldPlay(!shouldPlay)}
      >
        <Image
          blurRadius={25}
          resizeMode="cover"
          source={{ uri: memeInfo.uri.replace('.mp4', '.jpeg') }}
          style={[styles.image, { position: 'absolute' }]}
        />
        <Show
          when={memeInfo.contentType == 'image'}
          fallback={
            <>
              <Animated.View
                style={[
                  styles.pressablePlay,
                  {
                    opacity: !shouldPlay ? 1 : 0,
                    top: cardHeight / 2 - dimensions[11] / 2.3,
                  },
                ]}
              >
                <FastImage
                  source={require('@images/UGCFlow/MemePreview.webp')}
                  style={{
                    flex: 1,
                  }}
                />
              </Animated.View>
              <VideoContent
                isLooping
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={shouldPlay}
                source={{ uri: memeInfo.uri }}
                style={styles.image}
              />
            </>
          }
        >
          <FastImage
            resizeMode="contain"
            source={{ uri: memeInfo.uri }}
            style={styles.image}
          />
        </Show>
      </Pressable>

      <View style={styles.innerWrapper}>
        <StyledText style={{ color: colors.blueTypo }} variant="h3">
          Share with others who will relate too
        </StyledText>
        <View style={{ gap: 12 }}>
          <AvatarList onSharePress={onSharePress} />
          <PlatformSection memeInfo={memeInfo} />
        </View>
      </View>
      <FastImage
        source={require('@images/meme-swipe-screen/relate-seal.webp')}
        style={{
          height: 84,
          width: 84,
          position: 'absolute',
          top: -42,
          left: -16,
        }}
      />
    </View>
  );
};

export default RelateCard;
