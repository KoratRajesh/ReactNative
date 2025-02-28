import { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  LocalCategory,
  MemeTaggingData,
  TagMemeItemData,
  useMemeTaggingData,
} from '@hooks';
import { Chip, CrossIcon, PlusIcon, Show, StyledText } from '@components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { MemeTaggingNavigationProp } from '../../types';
import { getSelectedSeedsV2 } from '../../../../utils';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { CommonSeed } from '@api/v3/ugc/types';

const CategoryTags = () => {
  const queryClient = useQueryClient();

  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });

  const selectedGroups = useMemo(() => {
    if (!currentMeme) return [];
    return getSelectedSeedsV2(currentMeme);
  }, [currentMeme]);
  const navigation = useNavigation<MemeTaggingNavigationProp>();

  const onPressAddTag = () => {
    AnalyticsManager.logEvent({
      eventName: 'Add Tag button',
      eventType: EventEnum.UGCMemeTagScreen,
    });
    navigation.navigate('CategoryTags', {
      imageUri: currentMeme?.local.path ?? '',
      mime: currentMeme?.local.mime ?? '',
    });
  };

  /**
   * Handle the onPress event for a seed in a category.
   * @param {Group} seed - The seed group to be handled.
   */
  const onPressGroup = useCallback(
    (seed: CommonSeed) => {
      if (!currentMeme) return;

      let categoryIdToRemove: number | undefined;
      let updatedCategory: LocalCategory | undefined;
      for (const [categoryId, category] of currentMeme.categories.entries()) {
        if (categoryId === seed.tagId) {
          categoryIdToRemove = categoryId;
          break;
        }
        if (category.groups.has(seed.tagId)) {
          categoryIdToRemove = categoryId;
          updatedCategory = {
            ...category,
            groups: new Map(category.groups),
          };
          updatedCategory.groups.delete(seed.tagId);
          break;
        }
      }

      if (!categoryIdToRemove) return;
      const updatedCurrentMeme: TagMemeItemData = {
        ...currentMeme,
        categories: new Map(currentMeme.categories), // Clone the categories map
      };
      if (updatedCategory) {
        updatedCurrentMeme.categories.set(categoryIdToRemove, updatedCategory);
      } else {
        updatedCurrentMeme.categories.delete(categoryIdToRemove);
      }
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          const ugcMemesCopy = new Map(previousData.ugcMemes);

          ugcMemesCopy.set(currentMeme.identifier, updatedCurrentMeme);

          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: ugcMemesCopy,
          };
        }
      );
    },
    [currentMeme, queryClient]
  );

  const renderTags = selectedGroups.map((group) => (
    <View key={group.tagId} style={{ gap: 12 }}>
      <Chip
        isSelected
        icon={<CrossIcon />}
        label={group.tagTitle}
        onIconPress={() => onPressGroup(group)}
      />
    </View>
  ));

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
        <StyledText variant="h4">What is this meme about?</StyledText>
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          Add appropriate tags
        </StyledText>
      </View>
      <View style={styles.chipWrapper}>
        {renderTags}
        <View style={styles.addChip}>
          <Show when={currentMeme ? selectedGroups.length < 3 : false}>
            <Pressable style={styles.addTagButton} onPress={onPressAddTag}>
              <StyledText style={styles.addTag} variant="b2-m">
                Add Tag
              </StyledText>
              <PlusIcon color={colors.common.white} size={dimensions[4]} />
            </Pressable>
          </Show>
        </View>
      </View>
    </View>
  );
};

export default CategoryTags;
