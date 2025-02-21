import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import { ArrowIcon, CrossIcon, Show, MinusIcon, StyledText } from '@components';
import { useMemeSeedsQueryV2 } from '@hooks';

import styles from './styles';
import type { Props, TooltipProps } from './types';
import { SeedRef } from '../../types';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors, dimensions } from '@foundation';
import { MemeCategorySection, SeedData } from '@api/v3/tags/types';
import Animated, { FadeInUp } from 'react-native-reanimated';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const VibeSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const isDataInitializedRef = useRef(false);
    const [selectedSeeds, setSelectedSeeds] = useState<number[]>([]);
    const [selectedTopics, setSelectedTopics] = useState<number[]>([]);
    const isSubtopicEditRef = useRef(false);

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
      if (
        isDataInitializedRef.current &&
        selectedSeeds.length < MIN_MEME_VIBE_SELECTIONS
      ) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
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
                  (isSelected) => toggleSeed(firstSeedItem, isSelected, true)
                )}
                {secondSeedItem ? (
                  renderSeedTile(
                    secondSeedItem,
                    isSecondSeedSelected,
                    (isSelected) => toggleSeed(secondSeedItem, isSelected, true)
                  )
                ) : (
                  <View style={styles.emptyBox} />
                )}
                <Show when={selectedExpandCategory === firstSeedItem.tagId}>
                  <TooltipView
                    data={firstSeedItem.subtopics ?? []}
                    isLeftSide={selectedExpandCategory === firstSeedItem.tagId}
                    selectedChips={selectedSeeds}
                    toggleSeed={toggleSeed}
                    onCrossPress={() => setSelectedExpandCategory(0)}
                  />
                </Show>
                {secondSeedItem ? (
                  <Show when={selectedExpandCategory === secondSeedItem.tagId}>
                    <TooltipView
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
          style={[styles.cardWrapper, isSelected && styles.selectedWrapper]}
          onPress={() => {
            if (isSelected) setSelectedExpandCategory(0);
            toggleSeed(!isSelected);
          }}
        >
          <FastImage
            source={{ uri: seedItem.iconUrl ?? '' }}
            style={styles.gif}
          />
          <StyledText style={styles.chipTitle} variant="b2-m">
            {seedItem.tagTitle}
          </StyledText>
          <Show when={(seedItem.subtopics?.length ?? 0) > 0}>
            <Pressable
              style={[
                seedItem.tagId === selectedExpandCategory
                  ? styles.openDropdown
                  : styles.closeDropdown,
                styles.dropdownIcon,
              ]}
              onPress={() => {
                if (!isSelected) toggleSeed(true);
                setSelectedExpandCategory(
                  selectedExpandCategory === seedItem.tagId ? 0 : seedItem.tagId
                );
              }}
            >
              {seedItem.tagId === selectedExpandCategory ? (
                <MinusIcon color={colors.primary.yaleBlue} size={12} />
              ) : (
                <ArrowIcon color={colors.primary.yaleBlue} size={12} />
              )}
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

const TooltipView = ({
  onCrossPress,
  data,
  isLeftSide,
  toggleSeed,
  selectedChips,
}: TooltipProps) => {
  const isSelected = (tagId: number) => selectedChips.includes(tagId);
  return (
    <Animated.View entering={FadeInUp}>
      <View style={styles.tooltipWrapper}>
        <View style={styles.tooltipInsideWrap}>
          <StyledText style={styles.subTopicTitle} variant="b2-m">
            Choose a sub-topic you like (optional)
          </StyledText>
          <Pressable onPress={onCrossPress}>
            <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          </Pressable>
        </View>
        <View style={styles.subcategoryWrap}>
          {data.map((item, index) => (
            <Pressable
              key={`${item}-${index}`}
              style={[
                styles.chipWrapper,
                isSelected(item.tagId) ? styles.selectedSubtopic : null,
              ]}
              onPress={() => {
                toggleSeed(item, !isSelected(item.tagId), false);
              }}
            >
              <StyledText
                variant="c1-m"
                style={
                  isSelected(item.tagId)
                    ? styles.selectedSubTopicName
                    : styles.normalSubTopicName
                }
              >
                {item.tagTitle}
              </StyledText>
            </Pressable>
          ))}
        </View>
        <View
          style={[
            styles.tooltipIcon,
            isLeftSide ? styles.leftTooltipIcon : styles.rightTooltipIcon,
          ]}
        >
          <Tip color={colors.primary.blueShadesBlue_10} size={12} />
        </View>
      </View>
    </Animated.View>
  );
};
