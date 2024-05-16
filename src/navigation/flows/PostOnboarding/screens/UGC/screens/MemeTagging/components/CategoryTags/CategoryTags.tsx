import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { Group } from '@api/v3/ugc/types';
import { Chip, CrossIcon, PlusIcon, Show, StyledText } from '@components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { MemeTaggingNavigationProp } from '../../types';
import { getSelectedSeedsV2 } from '../../../../utils';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const CategoryTags = () => {
  const { data: categoriesData } = useFetchAllUgcTags({
    select: (data) => data.categories,
  });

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
    (seed: Group) => {
      if (!currentMeme) return;

      const category = currentMeme.categories.get(seed.categoryId);

      if (!category) return;

      const isSelected = category.groups.has(seed.id);

      // Clone the category object and update the groups
      const updatedCategory = {
        ...category,
        groups: new Map(category.groups), // Clone the groups map
      };

      if (!isSelected) {
        updatedCategory.groups.set(seed.id, seed);
      } else {
        updatedCategory.groups.delete(seed.id);
      }

      // Clone the meme object and update the categories
      const updatedCurrentMeme: TagMemeItemData = {
        ...currentMeme,
        categories: new Map(currentMeme.categories), // Clone the categories map
      };

      updatedCurrentMeme.categories.set(seed.categoryId, updatedCategory);

      // Update React Query data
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
    <View key={group.id} style={{ gap: 12 }}>
      <Chip
        isSelected
        icon={<CrossIcon />}
        label={group.name}
        onIconPress={() => onPressGroup(group)}
      />
    </View>
  ));
  const selectedCategoryNames = useMemo(() => {
    if (!currentMeme) return '';
    return Array.from(currentMeme?.categories.values())
      .filter((category) => category.groups.size > 0)
      .map((category) => category.name)
      .join(', ');
  }, [currentMeme]);
  const subHeader =
    selectedGroups.length > 0
      ? 'Selected tags under ' + selectedCategoryNames
      : categoriesData?.subHeader;

  return (
    <View style={styles.wrapper}>
      <View style={{ gap: 4 }}>
        <StyledText variant="h4">{categoriesData?.header}</StyledText>
        <StyledText
          style={{ color: colors._newColors.typography.onyx }}
          variant="b2-m"
        >
          {subHeader}
        </StyledText>
      </View>
      <View style={styles.chipWrapper}>
        {renderTags}
        <View style={styles.addChip}>
          <Show when={currentMeme ? selectedGroups.length < 3 : false}>
            <Chip
              isSelected
              colorScheme="steelBlue"
              icon={<PlusIcon />}
              label="Add tag"
              onPress={onPressAddTag}
            />
          </Show>
        </View>
      </View>
    </View>
  );
};

export default CategoryTags;
