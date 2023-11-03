import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Dimensions, Keyboard, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';
import Toast from 'react-native-toast-message';

import { type Group } from '@api/v3/ugc/types';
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
import {
  LocalCategory,
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { QueryKeyGenerator, generateUniqueList } from '@utils';
import { useQueryClient } from '@providers';

import styles from './styles';
import { Props, SearchType } from './types';

import { getSelectedSeedsV2 } from '../../../../utils';
import SearchTagSheet from '../SearchTagSheet';
import { useNavigation } from '@react-navigation/native';
import { SpecificSeedsNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';

const CategorySection = ({ categoryId }: Props) => {
  const categorySnapshot = useRef<LocalCategory>();
  const { data: memeTaggingData } = useMemeTaggingData();
  const { data: allCategories = [] } = useFetchAllUgcTags({
    select: (data) => data.categories.seeds,
  });
  const category = useMemo(() => {
    const category = allCategories.filter((item) => item.id == categoryId)[0];
    const extraTags =
      memeTaggingData?.currentMeme?.categories.get(categoryId)?.groups;
    if (!extraTags) return category;
    const extraGroups = Array.from(extraTags?.values());
    const mergedArray = generateUniqueList<Group>(
      category.groups.filter(
        (item) =>
          item.memeId == -1 ||
          item.memeId == memeTaggingData.currentMeme.identifier
      ),
      extraGroups
    );

    category.groups = mergedArray;
    return category;
  }, [
    allCategories,
    categoryId,
    memeTaggingData?.currentMeme?.categories,
    memeTaggingData?.currentMeme.identifier,
  ]);

  const queryClient = useQueryClient();
  const searchTagRef = useRef<BottomSheetRef>(null);
  const [searchType, setSearchType] = useState<SearchType>('backend');
  const navigation = useNavigation<SpecificSeedsNavigationProp>();

  const selectedSeedsCount = useMemo(() => {
    if (!memeTaggingData) return [];
    return getSelectedSeedsV2(memeTaggingData.currentMeme);
  }, [memeTaggingData]);

  const newOnPress = useCallback(
    (seed: Group, fromSearch: boolean) => {
      if (!memeTaggingData) return;
      const category = memeTaggingData.currentMeme.categories.get(categoryId);
      if (!category) return;
      const isSelected = category.groups.has(seed.id);

      if (selectedSeedsCount.length >= 3 && !isSelected) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }
      const sameItem = selectedSeedsCount.find(
        (item) => item.name === seed.name
      );

      if (sameItem) {
        if (sameItem.categoryId !== categoryId) {
          Toast.show({
            type: 'warningToast',
            text1: 'You have already selected this tag',
          });
          return;
        } else if (categoryId == sameItem.categoryId) {
          if (!isSelected) {
            Toast.show({
              type: 'warningToast',
              text1: 'You have already selected this tag',
            });
            return;
          }
        }
      }
      // Clone the category object and update the groups
      const updatedCategory = {
        ...category,
        groups: new Map(category.groups), // Clone the groups map
      };
      const updatedSeed = seed;
      if (fromSearch) {
        updatedSeed['fromSearch'] = fromSearch;
        updatedSeed['memeId'] = memeTaggingData.currentMeme.identifier;
      }

      if (!isSelected) {
        updatedCategory.groups.set(seed.id, seed);
      } else {
        updatedCategory.groups.delete(seed.id);
      }

      // Clone the meme object and update the categories
      const updatedCurrentMeme: TagMemeItemData = {
        ...memeTaggingData.currentMeme,
        categories: new Map(memeTaggingData.currentMeme.categories), // Clone the categories map
      };

      updatedCurrentMeme.categories.set(categoryId, updatedCategory);

      // Update React Query data
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          const ugcMemesCopy = new Map(previousData.ugcMemes);

          ugcMemesCopy.set(
            memeTaggingData.currentMeme.identifier,
            updatedCurrentMeme
          );

          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: ugcMemesCopy,
          };
        }
      );
    },
    [categoryId, memeTaggingData, queryClient, selectedSeedsCount]
  );

  const onSearchSeed = (item: Group) => {
    const sameItem = category.groups.find((seed) => item.name === seed.name);
    if (sameItem) {
      newOnPress(sameItem, false);
      searchTagRef.current?.dismiss();
      return;
    }
    newOnPress(item, true);
    searchTagRef.current?.dismiss();
  };

  const onPressCross = () => {
    categorySnapshot.current =
      memeTaggingData?.currentMeme.categories.get(categoryId);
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
          memeTaggingData?.currentMeme.categories.size === 1 &&
          navigation.canGoBack() &&
          memeTaggingData?.currentMeme.categories.has(
            categorySnapshot.current?.id as number
          )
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
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCGroupScreen,
      eventName: 'Add Tag Button',
      properties: {
        type,
      },
    });
  };

  const renderTags = category.groups.map((tag) => {
    const groupsMap = new Map(
      memeTaggingData?.currentMeme.categories.get(categoryId)?.groups
    );
    return (
      <Chip
        key={tag.id}
        isSelected={groupsMap.has(tag.id)}
        label={tag.name}
        onPress={() => newOnPress(tag, false)}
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

  useEffect(() => {
    Keyboard.addListener('keyboardWillHide', () => {
      searchTagRef.current?.dismiss();
    });
  }, []);

  return (
    <>
      <View style={styles.wrapper}>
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
          <Pressable style={{ padding: 4 }} onPress={onPressCross}>
            <CrossIcon size={dimensions[5]} />
          </Pressable>
        </View>
        <View style={styles.divider} />
        <View style={styles.seedsSection}>
          {renderTags}
          <Show when={selectedSeedsCount.length < 3}>{tagView}</Show>
        </View>
      </View>
      <BottomSheet ref={searchTagRef} snapPoints={['50%']}>
        <SearchTagSheet
          categoryId={categoryId}
          searchType={searchType}
          onAdd={onSearchSeed}
        />
      </BottomSheet>
    </>
  );
};

export default CategorySection;
