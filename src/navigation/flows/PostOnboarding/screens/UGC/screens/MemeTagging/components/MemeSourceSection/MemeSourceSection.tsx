import { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Chip, Show, StyledText } from '@components';
import styles from './styles';
import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { PublishSourceSeed } from '@api/v3/ugc/types';
import { QueryKeyGenerator } from '@utils';
import { queryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { MemeTaggingNavigationProp } from '../../types';

const MemeSourceSection = () => {
  const navigation = useNavigation<MemeTaggingNavigationProp>();
  const { data: publishSources } = useFetchAllUgcTags({
    select: (data) => data.publishSources,
  });
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });

  const onPressSeed = useCallback(
    (tag: PublishSourceSeed) => {
      if (!currentMeme) return;

      const mapCopy = new Map(currentMeme['publishSources']);

      if (mapCopy.has(tag.id)) {
        mapCopy.delete(tag.id);
      } else {
        mapCopy.set(tag.id, tag);
      }

      const updatedCurrentMeme: TagMemeItemData = {
        ...currentMeme,
        publishSources: mapCopy,
      };

      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: previousData.ugcMemes.set(
              updatedCurrentMeme.identifier,
              updatedCurrentMeme
            ),
          };
        }
      );
    },
    [currentMeme]
  );
  const navigateToFtue = () => {
    navigation.navigate('UgcFTUE');
  };
  const seeds = useMemo(() => {
    if (!publishSources) return [];
    return publishSources.seeds;
  }, [publishSources]);

  const selectedPreferences = useMemo(() => {
    if (!currentMeme) return new Map<number, PublishSourceSeed>();
    return currentMeme.publishSources;
  }, [currentMeme]);

  const renderTags = seeds.map((tag) => {
    const isSelected = selectedPreferences?.has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          icon={<FastImage source={{ uri: tag.iconUrl }} style={styles.icon} />}
          iconPosition="left"
          isSelected={isSelected ?? false}
          label={tag.name}
          onPress={() => onPressSeed(tag)}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <StyledText variant="h4">{publishSources?.header}</StyledText>
        <Show when={!!publishSources?.headerIconUrl}>
          <Pressable onPress={navigateToFtue}>
            <FastImage
              source={{ uri: publishSources?.headerIconUrl ?? '' }}
              style={styles.questionCircle}
            />
          </Pressable>
        </Show>
      </View>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default MemeSourceSection;
