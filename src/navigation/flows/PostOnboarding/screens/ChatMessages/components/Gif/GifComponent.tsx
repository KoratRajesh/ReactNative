import { GiphyMediaView } from '@giphy/react-native-sdk';
import { useEffect, useRef, useState } from 'react';
import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { colors, gridSystem } from '@foundation';
import primitiveStorage from '@storage/primitiveStorage';
import { chatMediaSizeKey } from '@db/realm/models/ChatMessageMedia';

import styles from './styles';
import { GifProps } from './types';
import { StyledText } from '@components';

const GifComponent = ({ id, messageId }: GifProps) => {
  const giphyViewRef = useRef<GiphyMediaView>(null);
  const playTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const playGif = () => {
    if (playTimeoutRef.current) {
      clearTimeout(playTimeoutRef.current);
    }

    giphyViewRef.current?.resume();

    // Stop the GIF after 10 seconds of continuous playback.
    playTimeoutRef.current = setTimeout(() => {
      giphyViewRef.current?.pause();
      playTimeoutRef.current = null;
    }, 10000);
  };
  const gifURL = `https://media.giphy.com/media/${id}/giphy.gif`;
  const [imageSize, setImageSize] = useState<{ height: number; width: number }>(
    { height: 0, width: 0 }
  );

  const imageSizeRead = useRef(false);

  const [aspectRatio, setAspectRatio] = useState(0);

  useEffect(() => {
    if (imageSizeRead.current) return;
    const stored = primitiveStorage.getString(chatMediaSizeKey(messageId));
    if (stored) {
      imageSizeRead.current = true;
      const { width, height } = JSON.parse(stored);
      setImageSize({ width, height });
      if (width !== 0 && height !== 0) setAspectRatio(width / height);
    }
  }, [messageId]);

  return (
    <Pressable onPress={playGif}>
      <FastImage
        resizeMode="contain"
        source={{
          uri: gifURL,
          cache: 'immutable',
          priority: 'high',
        }}
        style={
          aspectRatio === 0
            ? styles.media
            : {
                width:
                  imageSize.height > imageSize.width
                    ? gridSystem.nestedGrid.getWidthByColumns(5)
                    : gridSystem.nestedGrid.getWidthByColumns(5),
                height:
                  gridSystem.nestedGrid.getWidthByColumns(5) *
                  (1 / aspectRatio),
                borderRadius: 14,
                overflow: 'hidden',
              }
        }
        onLoad={(event) => {
          const { width, height } = event.nativeEvent;
          setImageSize({ width, height });
          setAspectRatio(width / height);
          if (!imageSizeRead.current) {
            imageSizeRead.current = true;
            primitiveStorage.set(
              chatMediaSizeKey(messageId),
              JSON.stringify({ width, height })
            );
          }
        }}
      />
      <View style={styles.gifCover} />
      <View style={styles.gifSignWrapper}>
        <StyledText style={{ color: colors.common.white }} variant="c1-m">
          GIF
        </StyledText>
      </View>
    </Pressable>
  );
};

export default GifComponent;
