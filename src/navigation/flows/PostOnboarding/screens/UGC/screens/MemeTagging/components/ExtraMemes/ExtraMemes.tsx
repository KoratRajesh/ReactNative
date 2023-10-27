import { useMemo, useRef } from 'react';
import { Pressable, View, Image } from 'react-native';
import Animated from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';
import { ResizeMode, Video } from 'expo-av';

import { BlurView, PlusIcon, Show, VideoContent } from '@components';

import { styles } from './styles';

import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';
import { getSelectedSeedsV2 } from '../../../../utils';

const ExtraMemes = ({ onAddPress }: Props) => {
  const { data } = useMemeTaggingData({});
  const { data: allTags } = useFetchAllUgcTags();

  const queryClient = useQueryClient();
  const setCurrentMeme = (image) => {
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previous: MemeTaggingData) => {
        return {
          ...previous,
          currentMeme: image,
        };
      }
    );
  };

  const miscMin = useMemo(() => {
    return allTags?.miscTags.selectMin ?? 0;
  }, [allTags]);
  const categoryMin = useMemo(() => {
    return allTags?.categories.selectMin ?? 0;
  }, [allTags]);
  const langMin = useMemo(() => {
    return allTags?.languages.selectMin ?? 0;
  }, [allTags]);

  const onAddTilePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Add more memes Button',
    });
    onAddPress();
  };
  const videoRef = useRef<Video>(null);
  const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
  const selectedMemeStyles = {
    borderColor: colors.steelBlue,
    borderWidth: 2,
  };

  const selectedMemes = useMemo(() => {
    if (data) {
      return Array.from(data.ugcMemes.values());
    } else {
      return [];
    }
  }, [data]);

  const renderedExtraMemes = selectedMemes.map((image) => {
    const isValid =
      image.languages.size >= langMin &&
      image.miscTags.size >= miscMin &&
      getSelectedSeedsV2(data?.currentMeme as TagMemeItemData).length >=
        categoryMin;
    return (
      <Pressable
        key={image.local.path}
        style={[
          styles.imageView,
          data?.currentMeme.identifier === image.identifier
            ? selectedMemeStyles
            : null,
        ]}
        onPress={() => setCurrentMeme(image)}
      >
        <Show
          when={image.local.mime === 'video/mp4'}
          fallback={
            <Image
              blurRadius={isValid ? 75 : 0}
              resizeMode="cover"
              source={{ uri: image.local.path }}
              style={styles.image}
            />
          }
        >
          <VideoContent
            ref={videoRef}
            isLooping
            isMuted={!!true}
            resizeMode={ResizeMode.COVER}
            shouldPlay={false}
            source={{ uri: image.local.path }}
            style={styles.image}
          />
        </Show>
        <Show when={isValid}>
          <FastImage
            source={require('@images/common/circular-checkbox.webp')}
            style={styles.tick}
          />
        </Show>
      </Pressable>
    );
  });
  if (!data) {
    return <View />;
  }
  return (
    <>
      <View style={{ height: 2, opacity: 0.2 }}>
        <BlurView />
      </View>
      <View style={styles.container}>
        {renderedExtraMemes}
        <Show when={data ? data.ugcMemes.size < 4 : false}>
          <AnimatedPressable style={styles.addTile} onPress={onAddTilePress}>
            <PlusIcon color={colors.steelBlue} size={dimensions[6]} />
          </AnimatedPressable>
        </Show>
      </View>
    </>
  );
};

export default ExtraMemes;
