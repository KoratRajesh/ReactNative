import { useCallback, useContext, useMemo, useRef } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';

import { CategorySeed, Group } from '@api/v3/ugc/types';
import { colors, dimensions } from '@foundation';
import {
  BottomSheet,
  BottomSheetRef,
  Chip,
  CrossIcon,
  PlusIcon,
  Show,
  StyledText,
} from '@components';

import styles from './styles';
import { Props } from './types';

import { UgcTagContext, UgcTagSetterContext } from '../../../../providers';
import { getSelectedSeeds } from '../../../../utils';
import SearchTagSheet from '../SearchTagSheet';
import Toast from 'react-native-toast-message';

const CategorySection = ({ category }: Props) => {
  const setSelectedCategories = useContext(UgcTagSetterContext);
  const selectedCategories = useContext(UgcTagContext);
  const searchTagRef = useRef<BottomSheetRef>(null);

  const selectedSeedsCount = useMemo(() => {
    return getSelectedSeeds(
      Array.from(
        selectedCategories?.categories.values() as IterableIterator<CategorySeed>
      ) as CategorySeed[]
    );
  }, [selectedCategories?.categories]);

  /**
   * Handle the onPress event for a seed in a category.
   * @param {Group} seed - The seed group to be handled.
   */
  const onPressSeed = useCallback(
    (seed: Group, fromSearch: boolean) => {
      console.log(seed);
      if (setSelectedCategories) {
        if (selectedSeedsCount.length >= 3 && !seed.isSelected) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          return;
        }
        setSelectedCategories((prev) => {
          const updatedCategories = new Map(prev.categories);
          const updatedCategory = { ...updatedCategories.get(category.id) };
          let updatedGroups = updatedCategory.groups || [];

          // If fromSearch is true and the seed is not already in groups, add it
          if (
            fromSearch &&
            !updatedGroups.some((group) => group.id === seed.id)
          ) {
            updatedGroups = [...updatedGroups, seed];
          }

          // Toggle isSelected for the specified seed
          updatedGroups = updatedGroups.map((group) => {
            if (group.id === seed.id) {
              return {
                ...group,
                isSelected: !group.isSelected,
              };
            }
            return group;
          });

          updatedCategory.groups = updatedGroups;
          updatedCategories.set(category.id, updatedCategory as CategorySeed);

          return {
            categories: updatedCategories,
          };
        });
      }
    },
    [category.id, selectedSeedsCount.length, setSelectedCategories]
  );

  const onSearchSeed = (item: Group) => {
    onPressSeed(item, true);
    searchTagRef.current?.dismiss();
  };

  const onPressCross = () => {
    Toast.show({
      visibilityTime: 5000,
      type: 'undoToast',
      position: 'bottom',
      props: {
        text: 'This category is removed',
        extraStyles: {
          borderRadius: 10,
          width: Dimensions.get('screen').width - 2 * 20,
        },
        onPressUndo: () => console.log(''),
      },
    });
  };

  const renderTags = category.groups.map((tag) => {
    return (
      <Chip
        key={tag.id}
        isSelected={tag.isSelected ?? false}
        label={tag.name}
        onPress={() => onPressSeed(tag, false)}
      />
    );
  });
  return (
    <>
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
          <Pressable onPress={onPressCross}>
            <CrossIcon size={dimensions[5]} />
          </Pressable>
        </View>
        <View style={styles.seedsSection}>
          {renderTags}
          <Show when={selectedSeedsCount.length < 3}>
            <Chip
              isSelected
              colorScheme="paleBlue"
              icon={<PlusIcon color={colors.blueTypo} />}
              iconPosition="left"
              label="Add"
              onPress={() => searchTagRef.current?.present()}
            />
          </Show>
        </View>
      </View>
      <BottomSheet ref={searchTagRef} snapPoints={['50%']}>
        <SearchTagSheet categoryId={category.id} onAdd={onSearchSeed} />
      </BottomSheet>
    </>
  );
};

export default CategorySection;
