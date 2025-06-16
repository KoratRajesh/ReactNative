import { GiphyMediaView } from '@giphy/react-native-sdk';
import { useRealm } from '@realm/react';
import { useEffect, useRef, useState } from 'react';
import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { UpdateMode } from 'realm';

import { colors, gridSystem } from '@foundation';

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

  const realm = useRealm();
  const imageSizeRead = useRef(false);

  const [aspectRatio, setAspectRatio] = useState(0);

  const messageObject = realm
    .objects('ChatMessageMedia')
    .filtered('messageId == $0', messageId);

  const saveImageSizeToDb = ({ height, width }) => {
    realm.write(() => {
      realm.create(
        'ChatMessageMedia',
        {
          messageId: messageId,
          height,
          width,
        },
        UpdateMode.Never
      );
    });
  };

  useEffect(() => {
    if (messageObject.length > 0 && !imageSizeRead.current) {
      imageSizeRead.current = true;
      const object = messageObject[0];
      const { height, width } = object;
      const h = height as number;
      const w = width as number;
      setImageSize({ height: h, width: w });
      if (height != 0 && width != 0) setAspectRatio(w / h);
    }
  }, [messageObject]);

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
          setImageSize({
            height: event.nativeEvent.height,
            width: event.nativeEvent.width,
          });
          setAspectRatio(event.nativeEvent.width / event.nativeEvent.height);
          if (messageObject.length <= 0) {
            imageSizeRead.current = true;

            saveImageSizeToDb({
              height: event.nativeEvent.height,
              width: event.nativeEvent.width,
            });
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
