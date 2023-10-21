import { View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { Chip, StyledText } from '@components';
import { useQueryClient } from '@providers';
import { MemeTaggingData, TagMemeItemData, useMemeTaggingData } from '@hooks';
import { QueryKeyGenerator } from '@utils';

import { CommonSeed } from '@api/v3/ugc/types';

import { Props } from './types';
import styles from './styles';
import { useCallback } from 'react';

const SelectableTags = ({ tags, type }: Props) => {
  const queryClient = useQueryClient();
  const { data } = useMemeTaggingData();

  const onPressSeed = useCallback(
    (tag: CommonSeed) => {
      if (!data) return;

      const mapCopy = new Map(data.currentMeme[type]);
      const maxReached = mapCopy.size >= tags.selectMax;

      if (!mapCopy.has(tag.id) && maxReached) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }
      if (mapCopy.has(tag.id)) {
        mapCopy.delete(tag.id);
      } else {
        mapCopy.set(tag.id, tag);
      }

      const updatedCurrentMeme: TagMemeItemData = {
        ...data.currentMeme,
        [type]: mapCopy,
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
    [data, queryClient, tags.selectMax, type]
  );

  const renderTags = tags.seeds.map((tag) => {
    const isSelected = data?.currentMeme[type].has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          isSelected={isSelected ?? false}
          label={tag.name}
          onPress={() => onPressSeed(tag)}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{tags.header}</StyledText>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default SelectableTags;
