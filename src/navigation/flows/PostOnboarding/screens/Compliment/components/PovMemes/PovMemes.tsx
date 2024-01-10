import { useCallback, useContext, useEffect, useRef, useState } from 'react';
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
import { IPov } from '@api/v3/matches/types';
import { ComplimentPov } from '@types';
// import CompatibleCategories from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components/CompatibleCategories';

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const Memes = ({ povMemes, reactToMatch }: Props) => {
  const { index } = useContext(ComplimentContext);
  const [visibleItems, setVisibleItems] = useState<IPov[]>([]);
  const flatlistRef = useRef<FlatList>(null);
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const queryClient = useQueryClient();
  const opacityAnimation = useRef(new Animated.Value(0)).current;
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: '70%',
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

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setVisibleItems(viewableItems.map(({ item }) => item)); // ideally only the data that is required should be stored in the state and not the whole object
  }, []);

  useEffect(() => {
    setVisibleItems(povMemes.map((meme) => meme));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onPressSend = useCallback(
    (message: string): void => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const { contentUrl, postId, cardDetails, cardType, prompt } =
        visibleItems[0];

      const povCompliment: ComplimentPov = {
        cardType,
      };

      switch (cardType) {
        case 'common_insights':
          povCompliment['commonInsights'] = {
            id: postId ?? 0,
            url: contentUrl,
            prompt: cardDetails?.commonInsights?.prompt ?? '',
          };
          break;
        case 'compatible_tags':
          povCompliment['compatibleTags'] = {
            header: cardDetails?.compatibleTags?.header ?? '',
            tags: cardDetails?.compatibleTags?.tags ?? [],
          };
          break;
        case 'schmooze_predicts':
          povCompliment['schmoozePredicts'] = {
            id: postId ?? 0,
            prompt: prompt ?? '',
            promptHeader: cardDetails?.schmoozePredicts?.promptHeader ?? '',
            url: contentUrl,
          };
          break;
        default:
          break;
      }

      reactToMatch({
        complimentedOnAsset: {
          id: postId ?? 0,
          url: contentUrl,
        },
        message,
        section: 'POV_MEMES',
        version: 2,
        meta: {
          povMemes: povCompliment,
        },
      });
    },
    [reactToMatch, visibleItems]
  );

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

  const renderTile = ({ item, index: i }: { item: IPov; index: number }) => {
    // const cardType = item.cardType;
    // if (cardType === 'compatible_tags') {
    //   return (
    //     <View style={[styles.item, { overflow: 'hidden' }]}>
    //       <FastImage
    //         source={require('@images/match-recommendation-screen/pov-animation-bg.webp')}
    //         style={StyleSheet.absoluteFillObject}
    //       />
    //       <View style={{ flex: 1 }}>
    //         <CompatibleCategories cardDetails={item.cardDetails} variant="sm" />
    //       </View>
    //     </View>
    //   );
    // }

    const isVideo = item.contentType === 'video';
    const shouldPlay =
      povMemes.length > 0 && visibleItems.length > 0
        ? povMemes[i].contentUrl === visibleItems[0].contentUrl
        : false;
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
      <View style={styles.compliment}>
        <Compliment section="watchList" onPressSend={onPressSend} />
      </View>
    </View>
  );
};

export default Memes;
