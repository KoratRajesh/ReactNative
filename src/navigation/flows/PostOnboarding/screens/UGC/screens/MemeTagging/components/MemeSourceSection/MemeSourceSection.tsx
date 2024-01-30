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
import { PublishSectionSeed } from '@api/v3/ugc/types';
import { QueryKeyGenerator } from '@utils';
import { queryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { MemeTaggingNavigationProp } from '../../types';

const MemeSourceSection = () => {
  const navigation = useNavigation<MemeTaggingNavigationProp>();
  const { data: publishSections } = useFetchAllUgcTags({
    select: (data) => data.publishSections,
  });
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });

  const onPressSeed = useCallback(
    (tag: number) => {
      if (!currentMeme) return;

      const mapCopy = new Set(currentMeme['publishSections']);

      if (mapCopy.has(tag)) {
        mapCopy.delete(tag);
      } else {
        mapCopy.add(tag);
      }

      const updatedCurrentMeme: TagMemeItemData = {
        ...currentMeme,
        publishSections: mapCopy,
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
    if (!publishSections) return [];
    return publishSections.seeds;
  }, [publishSections]);

  const selectedPreferences = useMemo(() => {
    if (!currentMeme) return new Map<number, PublishSectionSeed>();
    return currentMeme.publishSections;
  }, [currentMeme]);

  const renderTags = seeds.map((tag) => {
    const isSelected = selectedPreferences?.has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          icon={<FastImage source={{ uri: tag.iconUrl }} style={styles.icon} />}
          iconPosition="left"
          isSelected={isSelected ?? false}
          label={tag.label ?? ''}
          onPress={() => onPressSeed(tag.id)}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <StyledText variant="h4">{publishSections?.header}</StyledText>
        <Show when={!!publishSections?.headerIconUrl}>
          <Pressable onPress={navigateToFtue}>
            <FastImage
              source={{ uri: publishSections?.headerIconUrl ?? '' }}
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
