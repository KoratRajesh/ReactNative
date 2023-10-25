import { Pressable, View, Image } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BlurView, PlusIcon, Show, VideoContent } from '@components';

import { styles } from './styles';

import { colors, dimensions } from '@foundation';
import Animated from 'react-native-reanimated';
import { ResizeMode, Video } from 'expo-av';
import { useMemo, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  MemeTaggingData,
  useFetchMemeOfficerData,
  useMemeTaggingData,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator, getMemeFromGallery } from '@utils';
import { setInitialMemeData } from '../../utils';

const ExtraMemes = () => {
  const { data } = useMemeTaggingData({});
  const { data: ugcPermissions } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser.permissions,
  });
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

  const onAddPresss = async (maxFiles: number) => {
    const images = await getMemeFromGallery({
      maxFiles,
      canUploadVideo: ugcPermissions?.uploads.video,
    });
    const mapCopy = new Map(data?.ugcMemes);
    images.forEach((image) => {
      mapCopy.set(mapCopy.size, setInitialMemeData(image, mapCopy.size));
    });
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previousData: MemeTaggingData) => {
        return {
          ...previousData,
          ugcMemes: mapCopy,
        };
      }
    );
  };

  const onAddTilePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Add more memes Button',
    });
    onAddPresss(4 - (data ? data.ugcMemes.size : 0));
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
              blurRadius={image.isValid ? 75 : 0}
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
        <Show when={image.isValid}>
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
