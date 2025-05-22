import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  View,
  StyleSheet,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { FlatList } from 'react-native-gesture-handler';
import { ResizeMode } from 'expo-av';
import convertToProxy from 'react-native-video-cache';

import {
  MuteIcon,
  Show,
  StyledText,
  UnMuteIcon,
  VideoContent,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useVideoPlayQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { Props } from './types';
import styles from './styles';
import { IPov } from '@api/v3/matches/types';
import { Compliment, ComplimentPov } from '@types';
import { Blurhash } from 'react-native-blurhash';
import { useUpdateComplimentData } from '../../hooks';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const Memes = ({ povMemes, index }: Props) => {
  const [visibleItems, setVisibleItems] = useState<IPov[]>([]);
  const flatlistRef = useRef<FlatList>(null);
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const queryClient = useQueryClient();
  const firstTimeRef = useRef(true);
  const { updateComplimentData } = useUpdateComplimentData();
  const opacityAnimation = useRef(new Animated.Value(0)).current;
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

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

  const setComplimentData = useCallback(
    (currentItem: IPov) => {
      if (!currentItem) return;
      const povCompliment: ComplimentPov = {
        cardType: currentItem.cardType,
      };

      switch (currentItem.cardType) {
        case 'common_insights':
          povCompliment['commonInsights'] = {
            id: currentItem.postId ?? 0,
            url: currentItem.contentUrl,
            prompt: currentItem.cardDetails?.commonInsights?.prompt ?? '',
            thumbnailUrl: currentItem.thumbnailUrl ?? '',
            contentType: currentItem.contentType ?? '',
          };
          break;
        case 'compatible_tags':
          povCompliment['compatibleTags'] = {
            header: currentItem.cardDetails?.compatibleTags?.header ?? '',
            tags: currentItem.cardDetails?.compatibleTags?.tags ?? [],
          };
          break;
        case 'schmooze_predicts':
          povCompliment['schmoozePredicts'] = {
            id: currentItem.postId ?? 0,
            prompt: currentItem.prompt ?? '',
            promptHeader:
              currentItem.cardDetails?.schmoozePredicts?.promptHeader ?? '',
            url: currentItem.contentUrl,
            thumbnailUrl: currentItem.thumbnailUrl ?? '',
            contentType: currentItem.contentType ?? '',
          };
          break;
        default:
          break;
      }
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: currentItem.postId ?? 0,
          url: currentItem.contentUrl,
          thumbnailUrl: currentItem.thumbnailUrl ?? '',
        },
        section: 'POV_MEMES',
        version: 2,
        meta: {
          povMemes: povCompliment,
        },
      };
      updateComplimentData(compliment);
    },
    [updateComplimentData]
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length > 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      if (!viewableItems.length) return;

      setVisibleItems(viewableItems.map(({ item }) => item)); // ideally only the data that is required should be stored in the state and not the whole object
      const currentItem = viewableItems[0].item as IPov;
      if (!currentItem) return;
      setComplimentData(currentItem);
    },
    [setComplimentData]
  );

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (index > 0) {
      timeout = setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: true,
          offset: (itemWidth + gap) * index,
        });
      }, 1000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [index]);

  useEffect(() => {
    setVisibleItems(povMemes.map((item) => item));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (povMemes.length > 0 && firstTimeRef.current) {
      setComplimentData(povMemes[index]);
      firstTimeRef.current = false;
    }
  }, [povMemes, index, setComplimentData]);

  const renderTile = ({ item, index: i }: { item: IPov; index: number }) => {
    const isVideo = item.contentType === 'video';
    const shouldPlay =
      povMemes.length > 0 && visibleItems.length > 0
        ? povMemes[i].contentUrl === visibleItems[0].contentUrl
        : false;
    return (
      <Pressable style={styles.item} onPress={() => toggleMute(isVideo)}>
        <View style={styles.meme}>
          <Blurhash
            blurhash={item.contentBlurhash}
            style={StyleSheet.absoluteFillObject}
          />
          <Show
            when={isVideo}
            fallback={
              <FastImage
                resizeMode="contain"
                source={{ uri: item.contentUrl }}
                style={{ height: '100%' }}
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
                      color={colors.common.white}
                      fillColor={colors.common.white}
                      size={dimensions[6]}
                    />
                  }
                >
                  <MuteIcon
                    color={colors.common.white}
                    fillColor={colors.common.white}
                    size={dimensions[6]}
                  />
                </Show>
              </Animated.View>
              <VideoContent
                isLooping
                isMuted={isMuted}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={shouldPlay}
                source={{ uri: convertToProxy(item.contentUrl) }}
                style={{ height: '100%' }}
              />
            </>
          </Show>
        </View>
        <StyledText style={styles.promt} variant="b2-m">
          {item.prompt}
        </StyledText>
      </Pressable>
    );
  };

  return (
    <View style={{ gap: 12, flex: 1 }}>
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
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

export default Memes;
