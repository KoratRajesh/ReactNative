import { useMemo } from 'react';
import { Pressable, View, Image, Platform } from 'react-native';
import Animated from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import { BlurView, PlusIcon, Show } from '@components';

import { styles } from './styles';

import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
  useFetchUgcProfile,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';
import { getSelectedSeedsV2 } from '../../../../utils';
import { useUgcTaggingHelpers } from '../../utils';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ExtraMemes = ({ onAddPress, onExtraImagePress }: Props) => {
  const { data } = useMemeTaggingData({});
  const { totalMemes } = useUgcTaggingHelpers();
  const { data: allTags } = useFetchAllUgcTags();

  const { data: officerData } = useFetchUgcProfile({});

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
    if (onExtraImagePress) {
      onExtraImagePress(image.identifier ?? 0);
    }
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
  const selectedMemeStyles = {
    borderColor: colors.steelBlue,
    borderWidth: 2,
  };
  const unselectedMemeStyles = {
    borderColor: colors.chillGrey2,
    borderWidth: 2.2,
  };

  const selectedMemes = useMemo(() => {
    if (!data) return [];
    return Array.from(data.ugcMemes.values());
  }, [data]);

  const renderedExtraMemes = selectedMemes.map((image) => {
    const isValid =
      image.languages.size >= langMin &&
      image.miscTags.size >= miscMin &&
      getSelectedSeedsV2(image as TagMemeItemData).length >= categoryMin &&
      image.publishSections.size > 0;
    return (
      <Pressable
        key={image.local.path}
        style={[
          styles.imageView,
          data?.currentMeme.identifier === image.identifier
            ? selectedMemeStyles
            : unselectedMemeStyles,
        ]}
        onPress={() => setCurrentMeme(image)}
      >
        <Show
          when={image.local.mime === 'video/mp4'}
          fallback={
            <>
              <Show when={Platform.OS == 'ios'}>
                <Image
                  blurRadius={45}
                  resizeMode="cover"
                  source={{ uri: image.local.path }}
                  style={styles.imageBlur}
                />
              </Show>
              <Image
                blurRadius={isValid ? 10 : 0}
                resizeMode="contain"
                source={{ uri: image.local.path }}
                style={styles.image}
              />
            </>
          }
        >
          <Image
            blurRadius={isValid ? 10 : 0}
            resizeMode="cover"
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
  const showPlus =
    totalMemes.length < 4 &&
    officerData?.ugcUser.state !== 'NO_UGC_MEME_UPLOADED';

  return (
    <View style={styles.shadowWrapper}>
      <Show when={Platform.OS == 'android'}>
        <View style={{ height: 2, opacity: 0.08 }}>
          <BlurView />
        </View>
      </Show>
      <View style={styles.container}>
        {renderedExtraMemes}
        <Show when={showPlus}>
          <AnimatedPressable style={styles.addTile} onPress={onAddTilePress}>
            <PlusIcon color={colors.steelBlue} size={dimensions[6]} />
          </AnimatedPressable>
        </Show>
      </View>
    </View>
  );
};

export default ExtraMemes;
