import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import { ArrowIcon, Show, StyledText } from '@components';
import { useMemeSeedsQueryV2 } from '@hooks';

import styles from './styles';
import type { Props } from './types';
import { SeedRef } from '../../types';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { MemeCategorySection, SeedData } from '@api/v3/tags/types';
import { MemevibeSubtopicView } from '@navigation/flows/Common/ScreenWrappers/Memevibe/components';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const VibeSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged, setSwipeEnabled }, ref) => {
    const isDataInitializedRef = useRef(false);
    const [selectedSeeds, setSelectedSeeds] = useState<number[]>([]);
    const [selectedTopics, setSelectedTopics] = useState<number[]>([]);
    const isSubtopicEditRef = useRef(false);

    useEffect(() => {
      setSwipeEnabled(selectedTopics.length >= MIN_MEME_VIBE_SELECTIONS);
    }, [selectedTopics, setSwipeEnabled]);

    const { data: categorySeeds = [] } = useMemeSeedsQueryV2({
      select: (data) => data.data.memeVibeSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedArray: number[] = [];
          const newSelectedTopic: number[] = [];
          data.forEach((item) => {
            item.topics.forEach((seed) => {
              if (seed.isFollowed) {
                newSelectedSeedArray.push(seed.tagId);
                newSelectedTopic.push(seed.tagId);
              }
              seed.subtopics?.forEach((subtopic) => {
                if (subtopic.isFollowed) {
                  newSelectedSeedArray.push(subtopic.tagId);
                }
              });
            });
          });
          setSelectedTopics(newSelectedTopic);
          setSelectedSeeds(newSelectedSeedArray);
          isDataInitializedRef.current = true;
        }
      },
    });
    useEffect(() => {
      if (isDataInitializedRef.current && selectedSeeds.length === 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          visibilityTime: 3000,
          type: 'infoIconToast',
          props: {
            text: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics to continue`,
          },
          position: 'bottom',
        });
      }
    }, [selectedSeeds]);

    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => selectedSeeds,
      getSelectedTopics: () => selectedTopics,
      isSuptopicChange: () => isSubtopicEditRef.current,
    }));

    const toggleSeed = (
      seedItem: SeedData,
      isSelected: boolean,
      isMainTopic: boolean
    ) => {
      if (!seedItem) return;
      setSelectedSeeds((prevSeeds) => {
        let newSeeds = [...prevSeeds];
        if (isSelected) {
          if (seedItem.subtopics?.length ?? 0 > 0) {
            setSelectedExpandCategory(seedItem.tagId);
          }
          if (!newSeeds.includes(seedItem.tagId)) {
            newSeeds.push(seedItem.tagId);
          }
        } else {
          newSeeds = newSeeds.filter(
            (id) =>
              id !== seedItem.tagId &&
              !seedItem.subtopics?.some((subtopic) => subtopic.tagId === id)
          );
        }
        return newSeeds;
      });
      setSelectedTopics((prevTopics) => {
        let newSeeds = [...prevTopics];
        if (isMainTopic) {
          if (
            selectedExpandCategory !== 0 &&
            seedItem.tagId !== selectedExpandCategory &&
            (seedItem.subtopics?.length ?? 0) === 0
          ) {
            setSelectedExpandCategory(0);
          }
          if (isSelected && !newSeeds.includes(seedItem.tagId)) {
            newSeeds.push(seedItem.tagId);
          } else {
            newSeeds = newSeeds.filter((id) => id !== seedItem.tagId);
          }
        } else {
          isSubtopicEditRef.current = true;
        }
        return newSeeds;
      });
      setIsPreferenceChanged(true);
    };

    const [selectedExpandCategory, setSelectedExpandCategory] = useState(0);

    const renderSectionItem = ({ item }: { item: MemeCategorySection }) => (
      <View style={styles.listLineGap}>
        <StyledText variant="b2-b">{item.categoryName}</StyledText>
        {item.topics.map((_, categoryIndex) => {
          if (categoryIndex % 2 === 0) {
            const firstSeedItem = item.topics[categoryIndex];
            const isFirstSeedSelected = selectedSeeds.includes(
              firstSeedItem.tagId
            );
            const secondSeedItem = item.topics[categoryIndex + 1] ?? null;
            const isSecondSeedSelected = secondSeedItem
              ? selectedSeeds.includes(secondSeedItem.tagId)
              : false;
            return (
              <View key={firstSeedItem.tagId} style={styles.row}>
                {renderSeedTile(
                  firstSeedItem,
                  isFirstSeedSelected,
                  (isSelected) => {
                    if (selectedExpandCategory === firstSeedItem.tagId) {
                      setSelectedExpandCategory(0);
                    } else {
                      toggleSeed(firstSeedItem, isSelected, true);
                    }
                  }
                )}
                {secondSeedItem ? (
                  renderSeedTile(
                    secondSeedItem,
                    isSecondSeedSelected,
                    (isSelected) => {
                      if (selectedExpandCategory === secondSeedItem.tagId) {
                        setSelectedExpandCategory(0);
                      } else {
                        toggleSeed(secondSeedItem, isSelected, true);
                      }
                    }
                  )
                ) : (
                  <View style={styles.emptyBox} />
                )}
                <Show when={selectedExpandCategory === firstSeedItem.tagId}>
                  <MemevibeSubtopicView
                    data={firstSeedItem.subtopics ?? []}
                    isLeftSide={selectedExpandCategory === firstSeedItem.tagId}
                    selectedChips={selectedSeeds}
                    toggleSeed={toggleSeed}
                    onCrossPress={() => setSelectedExpandCategory(0)}
                  />
                </Show>
                {secondSeedItem ? (
                  <Show when={selectedExpandCategory === secondSeedItem.tagId}>
                    <MemevibeSubtopicView
                      data={secondSeedItem.subtopics ?? []}
                      selectedChips={selectedSeeds}
                      toggleSeed={toggleSeed}
                      isLeftSide={
                        selectedExpandCategory !== secondSeedItem.tagId
                      }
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
      seedItem: SeedData,
      isSelected: boolean,
      toggleSeed: (isSelected: boolean) => void
    ) => {
      if (!seedItem) return <View style={styles.emptyWrapper} />;

      return (
        <Pressable
          style={[styles.cardWrapper, isSelected ? styles.selectedWrapper : {}]}
          onPress={() => {
            if (isSelected) setSelectedExpandCategory(0);
            toggleSeed(!isSelected);
          }}
        >
          <FastImage
            source={{ uri: seedItem.iconUrl ?? '' }}
            style={styles.gif}
          />
          <StyledText
            variant="b2-m"
            style={[
              styles.chipTitle,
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
                if (!isSelected) toggleSeed(true);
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
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <StyledText variant="b-ultra">Meme vibe</StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more topics
          </StyledText>
        </View>
        <FlatList
          data={categorySeeds}
          keyExtractor={(item, index) => `section-${index}`}
          renderItem={renderSectionItem}
          scrollEnabled={false}
        />
      </View>
    );
  }
);

export default VibeSeedsSection;
