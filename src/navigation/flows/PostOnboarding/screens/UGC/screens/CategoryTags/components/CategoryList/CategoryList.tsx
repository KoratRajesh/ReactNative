import { useCallback, useContext, useMemo } from 'react';
import { FlatList, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import { StyledText } from '@components';
import styles from './styles';
import { useFetchAllUgcTags } from '@hooks';
import { CategorySeed } from '@api/v3/ugc/types';
import { UgcTagContext, UgcTagSetterContext } from '../../../../providers';
import { colors } from '@foundation';

const CategoryList = () => {
  const selectedCategories = useContext(UgcTagContext);
  const setSelectedCategories = useContext(UgcTagSetterContext);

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
  const onItemPress = useCallback(
    (item: CategorySeed) => {
      if (setSelectedCategories && selectedCategories) {
        if (
          !selectedCategories.categories.has(item.id) &&
          selectedCategories.categories.size == 2
        ) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          return;
        }
        setSelectedCategories((prev) => {
          const categoriesCopy = new Map(prev.categories);

          if (categoriesCopy.has(item.id)) {
            categoriesCopy.delete(item.id); // Remove the item
          } else {
            categoriesCopy.set(item.id, item); // Add the item
          }

          return {
            categories: categoriesCopy,
          };
        });
      }
    },
    [selectedCategories, setSelectedCategories]
  );

  const renderItem = ({ item }: { item: CategorySeed }) => {
    const isSelected = selectedCategories?.categories.has(item.id);
    const backgroundStyles = {
      backgroundColor: isSelected ? colors.tidalGreen : colors.chillGrey1,
    };
    return (
      <Pressable
        style={[styles.categoryItem, backgroundStyles]}
        onPress={() => onItemPress(item)}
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
