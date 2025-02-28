import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { ArrowIcon, Show, StyledText } from '@components';
import styles from './styles';
import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { colors } from '@foundation';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { CategorySeed, CommonSeed } from '@api/v3/ugc/types';
import CategorySubtopicView from '../CategorySubtopicView';

const CategoryList = () => {
  const [selectedExpandCategory, setSelectedExpandCategory] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const { data: taggingData } = useMemeTaggingData();
  const queryClient = useQueryClient();

  const { data: categories } = useFetchAllUgcTags({
    select: (data) => data.memeVibeSeeds,
  });

  const categorieToRender = useMemo(() => {
    if (categories) {
      return categories.seeds;
    } else {
      return [];
    }
  }, [categories]);

  const onPressCategory = useCallback(
    (tag: CommonSeed, isSubTopic?: boolean, mainTopicID?: number) => {
      if (!taggingData || !categories) return;

      const mapCopy = new Map(taggingData.currentMeme.categories);
      const maxReached = mapCopy.size >= categories.selectMax;

      if (isSubTopic && mainTopicID) {
        // Check if the main topic exists
        const mainTopic = mapCopy.get(mainTopicID);
        if (mainTopic) {
          const updatedGroups = new Map(mainTopic.groups);
          if (updatedGroups.has(tag.tagId)) {
            updatedGroups.delete(tag.tagId);
          } else {
            updatedGroups.set(tag.tagId, { ...tag });
          }
          // Update main topic with new group
          mapCopy.set(mainTopicID, {
            ...mainTopic,
            groups: updatedGroups,
          });
        }
      } else {
        if (!mapCopy.has(tag.tagId) && maxReached) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          return;
        }
        if (mapCopy.has(tag.tagId)) {
          mapCopy.delete(tag.tagId);
        } else {
          if (tag.subtopics?.length ?? 0 > 0) {
            setSelectedExpandCategory(tag.tagId);
          }
          const updatedTag = {
            ...tag,
            groups: new Map(),
          };
          mapCopy.set(tag.tagId, updatedTag);
        }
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

  const renderSectionItem = ({ item }: { item: CategorySeed }) => (
    <View style={styles.listLineGap}>
      <StyledText style={styles.categoryName} variant="b2-m">
        {item.categoryName}
      </StyledText>
      {item.topics.map((_, categoryIndex) => {
        if (categoryIndex % 2 === 0) {
          const firstSeedItem = item.topics[categoryIndex];
          const isFirstSeedSelected =
            taggingData?.currentMeme.categories.has(firstSeedItem.tagId) ??
            false;
          const secondSeedItem = item.topics[categoryIndex + 1] ?? null;
          const isSecondSeedSelected = secondSeedItem
            ? taggingData?.currentMeme.categories.has(secondSeedItem.tagId) ??
              false
            : false;
          return (
            <View key={firstSeedItem.tagId} style={styles.row}>
              {renderSeedTile(firstSeedItem, isFirstSeedSelected, () => {
                if (selectedExpandCategory === firstSeedItem.tagId) {
                  setSelectedExpandCategory(0);
                } else {
                  onPressCategory(firstSeedItem);
                }
              })}
              {secondSeedItem ? (
                renderSeedTile(secondSeedItem, isSecondSeedSelected, () => {
                  if (selectedExpandCategory === secondSeedItem.tagId) {
                    setSelectedExpandCategory(0);
                  } else {
                    onPressCategory(secondSeedItem);
                  }
                })
              ) : (
                <View style={styles.emptyBox} />
              )}
              <Show when={selectedExpandCategory === firstSeedItem.tagId}>
                <CategorySubtopicView
                  data={firstSeedItem.subtopics ?? []}
                  isLeftSide={selectedExpandCategory === firstSeedItem.tagId}
                  mainTopicID={firstSeedItem.tagId}
                  toggleSeed={(seedItem) => {
                    onPressCategory(seedItem, true, firstSeedItem.tagId);
                  }}
                  onCrossPress={() => setSelectedExpandCategory(0)}
                />
              </Show>
              {secondSeedItem ? (
                <Show when={selectedExpandCategory === secondSeedItem.tagId}>
                  <CategorySubtopicView
                    data={secondSeedItem.subtopics ?? []}
                    isLeftSide={selectedExpandCategory !== secondSeedItem.tagId}
                    mainTopicID={secondSeedItem.tagId}
                    toggleSeed={(seedItem) => {
                      onPressCategory(seedItem, true, secondSeedItem.tagId);
                    }}
                    onCrossPress={() => setSelectedExpandCategory(0)}
                  />
                </Show>
              ) : null}
            </View>
          );
        }
        return null;
      })}
    </View>
  );

  const renderSeedTile = (
    seedItem: CommonSeed,
    isSelected: boolean,
    toggleSeed: () => void
  ) => {
    if (!seedItem) return <View style={styles.emptyWrapper} />;
    return (
      <Pressable
        style={[styles.cardWrapper, isSelected ? styles.selectedWrapper : {}]}
        onPress={() => {
          if (isSelected) setSelectedExpandCategory(0);
          toggleSeed();
        }}
      >
        <FastImage
          resizeMode="cover"
          source={{ uri: seedItem.iconUrl ?? '' }}
          style={styles.gif}
        />
        <StyledText
          variant="b2-m"
          style={[
            styles.chipTitle,
            isSelected ? styles.selectedChipTitle : {},
            (seedItem.subtopics?.length ?? 0) > 0 && isSelected
              ? styles.dropdownButtonPadding
              : {},
          ]}
        >
          {seedItem.tagTitle}
        </StyledText>
        <Show when={(seedItem.subtopics?.length ?? 0) > 0 && isSelected}>
          <Pressable
            style={styles.dropdownIconView}
            onPress={() => {
              if (!isSelected) toggleSeed();
              setSelectedExpandCategory(
                selectedExpandCategory === seedItem.tagId ? 0 : seedItem.tagId
              );
            }}
          >
            <View
              style={[
                styles.dropdownIcon,
                seedItem.tagId === selectedExpandCategory
                  ? styles.openDropdown
                  : styles.closeDropdown,
              ]}
            >
              <ArrowIcon
                color={colors.common.white}
                size={10}
                strokeWidth={3}
              />
            </View>
          </Pressable>
        </Show>
      </Pressable>
    );
  };
  return (
    <FlatList
      ref={flatListRef}
      bounces={false}
      contentContainerStyle={styles.categoryList}
      data={categorieToRender}
      renderItem={renderSectionItem}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default CategoryList;
