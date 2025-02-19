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

    const { data: categorySeeds = [] } = useMemeSeedsQueryV2({
      select: (data) => data.data.memeVibeSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedMap = new Map<number, SeedData>();
          data.forEach((item) => {
            item.topics.forEach((seed) => {
              if (seed.isFollowed) {
                newSelectedSeedMap.set(seed.tagId, seed);
              }
              seed.subtopics?.forEach((subtopic) => {
                if (subtopic.isFollowed) {
                  newSelectedSeedMap.set(subtopic.tagId, subtopic);
                }
              });
            });
          });
          setSelectedSeedsData({ seeds: newSelectedSeedMap });
          isDataInitializedRef.current = true;
        }
      },
    });

    const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
      seeds: new Map<number, SeedData>(),
    }));
    const { seeds: selectedSeeds } = selectedSeedsData;
    useEffect(() => {
      if (
        isDataInitializedRef.current &&
        selectedSeeds.size < MIN_MEME_VIBE_SELECTIONS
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
      getSelectedSeeds: () => {
        return selectedSeeds;
      },
    }));

    const toggleSeed = (seedItem: SeedData, isSelected: boolean) => {
      if (!seedItem) return;
      setSelectedSeedsData(({ seeds }) => {
        const newSeeds = new Map(seeds);
        if (isSelected) {
          if ((seedItem.subtopics?.length ?? 0) > 0) {
            setSelectedExpandCategory(seedItem.tagId);
          }
          newSeeds.set(seedItem.tagId, seedItem);
        } else {
          newSeeds.delete(seedItem.tagId);
          // Remove any selected subtopics of this seedItem
          seedItem.subtopics?.forEach((subtopic) => {
            newSeeds.delete(subtopic.tagId);
          });
        }
        setIsPreferenceChanged(true);
        return { seeds: newSeeds };
      });
    };

    const [selectedExpandCategory, setSelectedExpandCategory] = useState(0);

    const renderSectionItem = ({ item }: { item: MemeCategorySection }) => (
      <View style={styles.listLineGap}>
        <StyledText variant="b2-b">{item.categoryName}</StyledText>
        {item.topics.map((_, categoryIndex) => {
          if (categoryIndex % 2 === 0) {
            const firstSeedItem = item.topics[categoryIndex];
            const isFirstSeedSelected = selectedSeeds.has(firstSeedItem.tagId);
            const secondSeedItem = item.topics[categoryIndex + 1] ?? null;
            const isSecondSeedSelected = secondSeedItem
              ? selectedSeeds.has(secondSeedItem.tagId)
              : false;
            return (
              <View key={firstSeedItem.tagId} style={styles.row}>
                {renderSeedTile(
                  firstSeedItem,
                  isFirstSeedSelected,
                  (isSelected) => toggleSeed(firstSeedItem, isSelected)
                )}
                {secondSeedItem ? (
                  renderSeedTile(
                    secondSeedItem,
                    isSecondSeedSelected,
                    (isSelected) => toggleSeed(secondSeedItem, isSelected)
                  )
                ) : (
                  <View style={{ flex: 1 }} />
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
            <Show
              when={selectedExpandCategory !== seedItem.tagId && isSelected}
              fallback={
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
                      selectedExpandCategory === seedItem.tagId
                        ? 0
                        : seedItem.tagId
                    );
                  }}
                >
                  {seedItem.tagId === selectedExpandCategory ? (
                    <MinusIcon color={colors.primary.yaleBlue} size={12} />
                  ) : (
                    <ArrowIcon color={colors.primary.yaleBlue} size={12} />
                  )}
                </Pressable>
              }
            >
              <View />
            </Show>
          </Show>
        </Pressable>
      );
    };

    return (
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <StyledText variant="h4">Meme vibe</StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more categories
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
  const isSelected = (tagId: number) => selectedChips.has(tagId);

  return (
    <Animated.View entering={FadeInUp}>
      <View style={styles.tooltipWrapper}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <StyledText
            style={{ color: colors.typography.vampireBlack }}
            variant="b2-m"
          >
            Choose a subtopic you like (optional)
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
                isSelected(item.tagId)
                  ? {
                      backgroundColor: colors.background.tidalGreen,
                      borderColor: colors.greenShades.greenDull1,
                    }
                  : null,
              ]}
              onPress={() => {
                toggleSeed(item, !isSelected(item.tagId));
              }}
            >
              <StyledText
                variant="c1-m"
                style={
                  isSelected(item.tagId)
                    ? { color: colors.typography.vampireBlack }
                    : { color: colors.typography.onyx }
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
