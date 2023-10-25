import { ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';
import Toast from 'react-native-toast-message';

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
import { MemeTaggingData, TagMemeItemData, useMemeTaggingData } from '@hooks';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';

import styles from './styles';
import { Props, SearchType } from './types';

import { getSelectedSeeds } from '../../../../utils';
import SearchTagSheet from '../SearchTagSheet';
import { useNavigation } from '@react-navigation/native';
import { SpecificSeedsNavigationProp } from '../../types';

const CategorySection = ({ category }: Props) => {
  const categorySnapshot = useRef<CategorySeed>();
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });
  const queryClient = useQueryClient();
  const searchTagRef = useRef<BottomSheetRef>(null);
  const [searchType, setSearchType] = useState<SearchType>('backend');
  const navigation = useNavigation<SpecificSeedsNavigationProp>();

  const selectedSeedsCount = useMemo(() => {
    return getSelectedSeeds(
      Array.from(
        currentMeme?.categories.values() as IterableIterator<CategorySeed>
      ) as CategorySeed[]
    );
  }, [currentMeme]);

  /**
   * Handle the onPress event for a seed in a category.
   * @param {Group} seed - The seed group to be handled.
   */
  const onPressGroup = useCallback(
    (seed: Group, fromSearch: boolean) => {
      if (!currentMeme) return;
      if (selectedSeedsCount.length >= 3 && !seed.isSelected) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }
      const selectedCategory = currentMeme.categories.get(
        seed.categoryId
      ) as CategorySeed;

      let updatedGroups = selectedCategory['groups'] || [];

      // If fromSearch is true and the seed is not already in groups, add it
      if (fromSearch && !updatedGroups.some((group) => group.id === seed.id)) {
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

      selectedCategory['groups'] = updatedGroups;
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
    [currentMeme, queryClient, selectedSeedsCount.length]
  );

  const onSearchSeed = (item: Group) => {
    onPressGroup(item, true);
    searchTagRef.current?.dismiss();
  };

  const onPressCross = () => {
    categorySnapshot.current = category;
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previous: MemeTaggingData) => {
        const mapCopy = new Map(previous.currentMeme.categories);
        mapCopy.delete(category.id);
        const updatedCurrentMeme: TagMemeItemData = {
          ...previous.currentMeme,
          categories: mapCopy,
        };
        return {
          ...previous,
          currentMeme: updatedCurrentMeme,
          ugcMemes: previous.ugcMemes.set(
            updatedCurrentMeme.identifier,
            updatedCurrentMeme
          ),
        };
      }
    );
    Toast.show({
      visibilityTime: 5000,
      type: 'undoToast',
      position: 'bottom',
      onHide: () => {
        if (
          currentMeme?.categories.size === 1 &&
          navigation.canGoBack() &&
          currentMeme?.categories.has(categorySnapshot.current?.id as number)
        ) {
          navigation.goBack();
        }
      },
      props: {
        text: 'This category is removed',
        extraStyles: {
          borderRadius: 10,
          width: Dimensions.get('screen').width - 2 * 20,
        },
        onPressUndo: () => {
          queryClient.setQueryData<MemeTaggingData>(
            QueryKeyGenerator.MemeTaggingData(),
            (previous: MemeTaggingData) => {
              if (!categorySnapshot.current) return previous;
              const mapCopy = new Map(previous.currentMeme.categories);
              mapCopy.set(
                categorySnapshot.current.id,
                categorySnapshot.current
              );
              const updatedCurrentMeme: TagMemeItemData = {
                ...previous.currentMeme,
                categories: mapCopy,
              };
              return {
                ...previous,
                currentMeme: updatedCurrentMeme,
                ugcMemes: previous.ugcMemes.set(
                  updatedCurrentMeme.identifier,
                  updatedCurrentMeme
                ),
              };
            }
          );
          categorySnapshot.current = undefined;
          Toast.hide();
        },
      },
    });
  };

  const onPressAddChip = (type: SearchType) => {
    setSearchType(type);
    searchTagRef.current?.present();
  };

  const renderTags = category.groups.map((tag) => {
    return (
      <Chip
        key={tag.id}
        isSelected={tag.isSelected ?? false}
        label={tag.name}
        onPress={() => onPressGroup(tag, false)}
      />
    );
  });

  let tagView: ReactNode = null;
  switch (category.name) {
    case 'Entertainment':
      tagView = (
        <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
          <Chip
            isSelected
            colorScheme="paleBlue"
            icon={<PlusIcon color={colors.blueTypo} />}
            iconPosition="left"
            label="Add Movie/Shows"
            onPress={() => onPressAddChip('movies')}
          />
          <Chip
            isSelected
            colorScheme="paleBlue"
            icon={<PlusIcon color={colors.blueTypo} />}
            iconPosition="left"
            label="Add Artist/Band"
            onPress={() => onPressAddChip('artist')}
          />
        </View>
      );
      break;
    case 'Sports':
      tagView = (
        <Chip
          isSelected
          colorScheme="paleBlue"
          icon={<PlusIcon color={colors.blueTypo} />}
          iconPosition="left"
          label="Add Sports"
          onPress={() => onPressAddChip('sports')}
        />
      );
      break;
    default:
      tagView = (
        <Chip
          isSelected
          colorScheme="paleBlue"
          icon={<PlusIcon color={colors.blueTypo} />}
          iconPosition="left"
          label="Add"
          onPress={() => onPressAddChip('backend')}
        />
      );
      break;
  }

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
          <Show when={selectedSeedsCount.length < 3}>{tagView}</Show>
        </View>
      </View>
      <BottomSheet ref={searchTagRef} snapPoints={['50%']}>
        <SearchTagSheet
          categoryId={category.id}
          searchType={searchType}
          onAdd={onSearchSeed}
        />
      </BottomSheet>
    </>
  );
};

export default CategorySection;
