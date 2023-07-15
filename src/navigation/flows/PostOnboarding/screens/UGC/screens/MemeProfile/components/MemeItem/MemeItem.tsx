import { Dimensions, Pressable, View } from 'react-native';
import { ResizeMode, Video } from 'expo-av';
import { Image } from 'expo-image';

import { Show, StyledText, VideoContent } from '@components';

import { styles } from './styles';
import type { Props } from './types';
import { UgcMeme } from '@types';
import { useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';

const MemeItem = ({ item, onPressRejected }: Props) => {
  const videoRef = useRef<Video>(null);
  return (
    <Pressable onPress={() => onPressRejected(item)}>
      <Show
        when={item.type === 'video'}
        fallback={
          <View>
            <Image source={item.url} style={styles.media} />
            <MetaInfo item={item} />
          </View>
        }
      >
        <View>
          <VideoContent
            ref={videoRef}
            isMuted
            resizeMode={ResizeMode.COVER}
            source={{ uri: item.url }}
            style={styles.media}
          />
          <MetaInfo item={item} />
        </View>
      </Show>
    </Pressable>
  );
};

const MetaInfo = ({ item }: { item: UgcMeme }) => {
  return (
    <View style={styles.memeinfo}>
      <LinearGradient
        end={{ x: 0, y: 0 }}
        start={{ x: 0, y: 1 }}
        colors={[
          'rgba(0, 0, 0, 0.9)',
          'rgba(0, 0, 0, 0.40)',
          'rgba(0, 0, 0, 0)',
        ]}
        style={{
          // ...StyleSheet.absoluteFillObject,
          backgroundColor: colors.black,
          borderBottomLeftRadius: dimensions[3],
          borderBottomRightRadius: dimensions[3],
          marginLeft: 4,
          height: 40,
          position: 'absolute',
          bottom: -2,
          alignSelf: 'center',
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
        <Image
          source={require('@images/UGCFlow/Report.webp')}
          style={{
            height: 16,
            aspectRatio: 1,
            marginLeft: 'auto',
            bottom: 5,
            right: 4,
          }}
        />
      </Show>
    </View>
  );
};

export default MemeItem;
