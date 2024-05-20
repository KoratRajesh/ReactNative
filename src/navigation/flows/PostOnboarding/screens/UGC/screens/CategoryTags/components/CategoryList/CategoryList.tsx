import { useCallback, useMemo } from 'react';
import { FlatList, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import { StyledText } from '@components';
import styles from './styles';
import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { CategorySeed } from '@api/v3/ugc/types';

import { colors } from '@foundation';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';

const CategoryList = () => {
  const { data: taggingData } = useMemeTaggingData();
  const queryClient = useQueryClient();

  const { data: categories } = useFetchAllUgcTags({
    select: (data) => data.categories,
  });

  const categorieToRender = useMemo(() => {
    if (categories) {
      return categories.seeds;
    } else {
      return [];
    }
  }, [categories]);

  const onPressCategory = useCallback(
    (tag: CategorySeed) => {
      if (!taggingData || !categories) return;

      const mapCopy = new Map(taggingData.currentMeme.categories);
      const maxReached = mapCopy.size >= categories.selectMax;

      if (!mapCopy.has(tag.id) && maxReached) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }

      if (mapCopy.has(tag.id)) {
        mapCopy.delete(tag.id);
      } else {
        const updatedTag = {
          ...tag,
          groups: new Map(),
        };
        mapCopy.set(tag.id, updatedTag);
      }

      const updatedCurrentMeme: TagMemeItemData = {
        ...taggingData.currentMeme,
        categories: mapCopy,
      };

      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: previousData.ugcMemes.set(
              taggingData.currentMeme.identifier,
              updatedCurrentMeme
            ),
          };
        }
      );
    },
    [categories, queryClient, taggingData]
  );

  const renderItem = ({ item }: { item: CategorySeed }) => {
    const isSelected = taggingData?.currentMeme.categories.has(item.id);
    const backgroundStyles = {
      backgroundColor: isSelected
        ? colors._newColors.background.tidalGreen
        : colors._newColors.monoVariants.chillGrey_1,
      borderColor: isSelected
        ? colors._newColors.greenShades.greenDull1
        : colors._newColors.common.transparent,
      borderWidth: isSelected ? 1.2 : 0,
    };
    return (
      <Pressable
        style={[styles.categoryItem, backgroundStyles]}
        onPress={() => onPressCategory(item)}
      >
        <FastImage
          style={styles.categoryImage}
          source={{
            uri: item.url,
          }}
        />
        <StyledText>{item.name}</StyledText>
      </Pressable>
    );
  };
  return (
    <FlatList
      bounces={false}
      contentContainerStyle={styles.categoryList}
      data={categorieToRender}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default CategoryList;
