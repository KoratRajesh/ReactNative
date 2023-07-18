import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { ResizeMode, Video } from 'expo-av';
import { Image } from 'expo-image';

import { Show, StyledText, VideoContent } from '@components';

import { styles } from './styles';
import type { Props } from './types';
import { UgcMeme } from '@types';
import { useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { dimensions } from '@foundation';

const MemeItem = ({ item, onPressRejected, index }: Props) => {
  const [isVideoReady, setIsVideoReady] = useState(false);
  console.log({ isVideoReady });
  const handleVideoReady = () => {
    console.log('hello ji');
    setIsVideoReady(true);
  };
  const videoRef = useRef<Video>(null);
  return (
    <Pressable onPress={() => onPressRejected(item)}>
      <Show
        when={item.type === 'video'}
        fallback={
          <View>
            <Image
              source={item.url}
              style={styles.media}
              placeholder={
                index % 2 == 0
                  ? require('@images/UGCFlow/Meme-loader-left.webp')
                  : require('@images/UGCFlow/Meme-loader-right.webp')
              }
            />
          </View>
        }
      >
        {/*  */}
        <View>
          <VideoContent
            ref={videoRef}
            isMuted
            resizeMode={ResizeMode.COVER}
            source={{ uri: item.url }}
            style={styles.media}
            onLoad={handleVideoReady}
          />
        </View>
      </Show>
      <View style={{ position: 'absolute', bottom: 0 }}>
        <MetaInfo item={item} />
      </View>
    </Pressable>
  );
};

const MetaInfo = ({ item }: { item: UgcMeme }) => {
  console.log(item.state);
  return (
    <View style={styles.memeinfo}>
      <LinearGradient
        end={{ x: 0, y: 1 }}
        start={{ x: 0, y: 0 }}
        colors={[
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0.288)',
          'rgba(0, 0, 0, 0.6264)',
        ]}
        style={{
          ...StyleSheet.absoluteFillObject,
          borderBottomLeftRadius: dimensions[3],
          borderBottomRightRadius: dimensions[3],
          marginLeft: 4,
          bottom: 1,
          top: -dimensions[3],
          width: (Dimensions.get('screen').width - 16) / 2,
        }}
      />
      <Show when={item.state === 'IN_CONTENT_MODERATION'}>
        <View style={styles.memeModerationInfo}>
          <Image
            source={require('@images/UGCFlow/clock-circle.webp')}
            style={styles.memeInfoIcon}
          />
          <StyledText style={styles.memeInfoText} variant="c1-m">
            In Moderation
          </StyledText>
        </View>
      </Show>
      <Show
        when={item.state === 'DUPLICATE' || item.state === 'REJECTED'}
        fallback={
          <View style={styles.memeInfoItem}>
            <Image
              source={require('@images/UGCFlow/Eye.webp')}
              style={styles.memeInfoIcon}
            />
            <StyledText style={styles.memeInfoText} variant="c1-m">
              {item.swipes}
            </StyledText>
          </View>
        }
      >
        <View style={styles.memeInfoItem}>
          <Image
            source={require('@images/UGCFlow/Report.webp')}
            style={{
              height: 16,
              aspectRatio: 1,
              bottom: 5,
            }}
          />
        </View>
      </Show>
    </View>
  );
};

export default MemeItem;
