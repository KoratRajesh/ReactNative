import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  View,
  StyleSheet,
  Image,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import { ResizeMode } from 'expo-av';

import { MuteIcon, Show, UnMuteIcon, VideoContent } from '@components';
import { colors, dimensions } from '@foundation';
import { useVideoPlayQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

import Compliment from '../Compliment';
import { Props } from './types';
import styles from './styles';
import { ComplimentContext } from '../../ComplimentScreen';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const Memes = ({ povMemes, reactToMatch }: Props) => {
  const { index } = useContext(ComplimentContext);
  const flatlistRef = useRef<FlatList>(null);
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const [currentStep, setCurrentStep] = useState(1);
  const queryClient = useQueryClient();
  const opacityAnimation = useRef(new Animated.Value(0)).current;

  const toggleMute = useCallback(
    (isVideo: boolean) => {
      if (!isVideo) return;
      setTimeout(() => {
        Animated.timing(opacityAnimation, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start(() => {
          setTimeout(() => {
            Animated.timing(opacityAnimation, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start();
          }, 1000);
        });
      }, 0);
      queryClient.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prev: VideoPlayQueryData) => {
          return { ...prev, isMuted: !prev.isMuted };
        }
      );
    },
    [opacityAnimation, queryClient]
  );

  const onPressSend = (message: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { contentUrl, postId } = povMemes[currentStep - 1];
    reactToMatch({
      complimentedOnAsset: {
        id: postId ?? 0,
        url: contentUrl,
      },
      message,
      section: 'POV_MEMES',
    });
  };

  useEffect(() => {
    if (index > 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }
  }, [index]);

  const onScroll = (event) => {
    const totalWidth = event.nativeEvent.layoutMeasurement.width;
    const xPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(xPosition / totalWidth);
    if (newIndex + 1 === currentStep) return;
    setCurrentStep(newIndex + 1);
  };

  const renderTile = ({ item, index: i }) => {
    const isVideo = item.contentType === 'video';
    const shouldPlay = povMemes.length > 1 ? i == currentStep - 1 : false;
    return (
      <Pressable style={styles.item} onPress={() => toggleMute(isVideo)}>
        <Image
          blurRadius={75}
          resizeMode="cover"
          source={{ uri: item.contentUrl.replace('.mp4', '.webp') }}
          style={{ ...StyleSheet.absoluteFillObject, ...styles.item }}
        />
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: item.contentUrl }}
              style={styles.imageTile}
            />
          }
        >
          <>
            <Animated.View
              style={[
                styles.pressablePlay,
                {
                  opacity: opacityAnimation,
                  left: itemWidth / 2 - dimensions[11] * 0.4,
                  top: '37.5%',
                },
              ]}
            >
              <Show
                when={!isMuted}
                fallback={
                  <UnMuteIcon
                    color={colors.white}
                    fillColor={colors.white}
                    size={dimensions[6]}
                  />
                }
              >
                <MuteIcon
                  color={colors.white}
                  fillColor={colors.white}
                  size={dimensions[6]}
                />
              </Show>
            </Animated.View>
            <VideoContent
              isLooping
              isMuted={isMuted}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={shouldPlay}
              source={{ uri: item.contentUrl }}
              style={styles.imageTile}
            />
          </>
        </Show>
      </Pressable>
    );
  };

  return (
    <View style={{ gap: 12 }}>
      <Animated.FlatList
        ref={flatlistRef}
        disableIntervalMomentum // to scroll items one by one [VIMP]
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.scrollView}
        data={povMemes}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTile}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        onScroll={onScroll}
      />
      <View style={styles.compliment}>
        <Compliment section="watchList" onPressSend={onPressSend} />
      </View>
    </View>
  );
};

export default Memes;
