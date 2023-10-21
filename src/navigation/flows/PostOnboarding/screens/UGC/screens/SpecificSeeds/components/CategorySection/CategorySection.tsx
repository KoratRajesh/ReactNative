import { useCallback, useContext } from 'react';
import { Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';

import { CategorySeed, Group } from '@api/v3/ugc/types';
import { colors, dimensions } from '@foundation';
import { Chip, CrossIcon, PlusIcon, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';

import { UgcTagContext, UgcTagSetterContext } from '../../../../providers';
import { getSelectedSeeds } from '../../../../utils';

const CategorySection = ({ category }: Props) => {
  const setSelectedCategories = useContext(UgcTagSetterContext);
  const selectedCategories = useContext(UgcTagContext);

  /**
   * Handle the onPress event for a seed in a category.
   * @param {Group} seed - The seed group to be handled.
   */
  const onPressSeed = useCallback(
    (seed: Group) => {
      if (setSelectedCategories) {
        const selectedSeedsCount = getSelectedSeeds(
          Array.from(
            selectedCategories?.categories.values() as IterableIterator<CategorySeed>
          ) as CategorySeed[]
        );
        if (selectedSeedsCount.length >= 3 && !seed.isSelected) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          return;
        }
        setSelectedCategories((prev) => {
          const updatedCategories = new Map(prev.categories);
          const updatedCategory = { ...updatedCategories.get(category.id) };

          updatedCategory.groups = updatedCategory.groups?.map((group) => {
            if (group.id === seed.id) {
              return {
                ...group,
                isSelected: !group.isSelected,
              };
            }
            return group;
          });

          updatedCategories.set(category.id, updatedCategory as CategorySeed);

          return {
            categories: updatedCategories,
          };
        });
      }
    },
    [category.id, selectedCategories?.categories, setSelectedCategories]
  );

  const renderTags = category.groups.map((tag) => {
    return (
      <Chip
        key={tag.id}
        isSelected={tag.isSelected ?? false}
        label={tag.name}
        onPress={() => onPressSeed(tag)}
      />
    );
  });
  return (
    <View>
      <View style={styles.header}>
        <View style={styles.categoryTitle}>
          <FastImage
            style={styles.categoryImage}
            source={{
              uri: category.url,
            }}
          />
          <StyledText>{category.name}</StyledText>
        </View>
        <Pressable onPress={() => console.log('remove icon')}>
          <CrossIcon size={dimensions[5]} />
        </Pressable>
      </View>
      <View style={styles.seedsSection}>
        {renderTags}
        <Chip
          isSelected
          colorScheme="paleBlue"
          icon={<PlusIcon color={colors.blueTypo} />}
          iconPosition="left"
          label="Add"
          onPress={() => console.log('open bottom sheet')}
        />
      </View>
    </View>
  );
};

export default CategorySection;
