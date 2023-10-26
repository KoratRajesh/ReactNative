import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { CategorySeed, Group } from '@api/v3/ugc/types';
import { Chip, CrossIcon, PlusIcon, Show, StyledText } from '@components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { MemeTaggingNavigationProp } from '../../types';
import { getSelectedSeeds } from '../../../../utils';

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
    return getSelectedSeeds(
      Array.from(currentMeme.categories.values()) as CategorySeed[]
    );
  }, [currentMeme]);
  const navigation = useNavigation<MemeTaggingNavigationProp>();

  const onPressAddTag = () => {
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
      const selectedCategory = currentMeme.categories.get(
        seed.categoryId
      ) as CategorySeed;
      selectedCategory['groups'] = selectedCategory.groups.map((group) => {
        if (group.id === seed.id) {
          return {
            ...group,
            isSelected: !group.isSelected,
          };
        }
        return group;
      });
      const mapCopy = new Map(currentMeme.categories);
      mapCopy.set(seed.categoryId, selectedCategory);
      const updatedCurrentMeme: TagMemeItemData = {
        ...currentMeme,
        categories: mapCopy,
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

  return (
    <View style={styles.wrapper}>
      <View style={{ gap: 4 }}>
        <StyledText>{categoriesData?.header}</StyledText>
        <StyledText variant="b2-m">{categoriesData?.subHeader}</StyledText>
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
