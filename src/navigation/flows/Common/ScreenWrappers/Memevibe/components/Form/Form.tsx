import { useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowIcon,
  CrossIcon,
  ForwardIcon,
  IconButton,
  MinusIcon,
  Show,
  StyledText,
} from '@components';

import {
  useMemeSeedsMutation,
  useMemeSeedsQueryV2,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
} from '@hooks';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props, TooltipProps } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import Toast from 'react-native-toast-message';
import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from 'react-native-fast-image';
import { MemeCategorySection, SeedData } from '@api/v3/tags/types';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const Form = ({ onSubmit, flow, hideLoading }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const bottomMenuStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const [selectedSeeds, setSelectedSeeds] = useState<number[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<number[]>([]);
  const [selectedSubTopics, setSelectedSubTopics] = useState<number[]>([]);

  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const isDataInitializedRef = useRef(false);
  const { data: categorySeeds = [] } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
    onSuccess: (data) => {
      if (!isDataInitializedRef.current) {
        const newSelectedSeedArray: number[] = [];
        data.forEach((item) => {
          item.topics.forEach((seed) => {
            if (seed.isFollowed) {
              newSelectedSeedArray.push(seed.tagId);
            }
            seed.subtopics?.forEach((subtopic) => {
              if (subtopic.isFollowed) {
                newSelectedSeedArray.push(subtopic.tagId);
              }
            });
          });
        });
        setSelectedSeeds(newSelectedSeedArray);
        isDataInitializedRef.current = true;
      }
    },
  });

  const { mutate: seedMutate } = useMemeSeedsMutation({
    onSuccess: () => {
      if (!hideLoading && onSubmit) {
        onSubmit();
      }
      if (flow === 'onboarding') {
        setSuccessStatus('memeVibe');
      }
    },
  });
  const { mutate } = useUserDetailsMutation();
  const saveMemeSeeds = () => {
    AnalyticsManager.logEvent({
      eventName: 'Meme Vibe L1 Tags',
      eventType: EventEnum.OnboardingMemeVibe,
      properties: {
        tags: Array.from(selectedSeeds.keys()),
      },
    });
    if (selectedSeeds.length < MIN_MEME_VIBE_SELECTIONS) {
      Toast.show({
        text1: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics`,
        type: 'warningToast',
      });
    } else {
      const uploadObj = {};
      if (flow === 'onboarding') {
        storeStepStatusLocally('memeVibe', {
          memeVibeIds: [],
          memeFilterIds: [],
          memeLanguageIds: selectedSeeds,
        });
        const failedKeysWithValues = getFailedKeysWithValues('memeVibe');
        const { ...updatedFailedKeysWithValues } = failedKeysWithValues;
        uploadObj['onboardingStatus'] = 'MEMEVIBE';
        uploadObj['isOnboarding'] = true;
        Object.assign(uploadObj, updatedFailedKeysWithValues);
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingMemeVibe,
        eventName: 'Selected topics',
        properties: {
          topics_selected: selectedTopics.length,
          sub_topics_selected: selectedSubTopics.length,
        },
      });
      mutate(uploadObj);
      seedMutate({
        language_seeds: [],
        filter_seeds: [],
        meme_vibe_seeds: selectedSeeds,
      });
      if (hideLoading && onSubmit) {
        onSubmit();
      }
    }
  };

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
      }
      return newSeeds;
    });
    setSelectedSubTopics((prevSubTopics) => {
      let newSeeds = [...prevSubTopics];
      if (!isMainTopic) {
        if (isSelected && !newSeeds.includes(seedItem.tagId)) {
          newSeeds.push(seedItem.tagId);
        } else {
          newSeeds = newSeeds.filter((id) => id !== seedItem.tagId);
        }
      } else if (!isSelected) {
        newSeeds = newSeeds.filter(
          (id) => !seedItem.subtopics?.some((subtopic) => subtopic.tagId === id)
        );
      }
      return newSeeds;
    });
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
                    isLeftSide={selectedExpandCategory !== secondSeedItem.tagId}
                    selectedChips={selectedSeeds}
                    toggleSeed={toggleSeed}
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
      <View style={styles.headerWrapper}>
        <ProfileProgressBar progress={9} />
        <View style={styles.header}>
          <StyledText variant="h3">😆 Pick your meme vibe</StyledText>
          <StyledText style={styles.headerDescription} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more topics
          </StyledText>
        </View>
      </View>
      <View style={styles.contentWrapper}>
        <FlatList
          data={categorySeeds}
          keyExtractor={(item, index) => `section-${index}`}
          renderItem={renderSectionItem}
        />
      </View>
      <Show when={selectedTopics.length > 0}>
        <View style={[styles.bottomMenu, bottomMenuStyle]}>
          <View style={styles.bottomMenuLeftPlaceholder} />
          <StyledText>
            {selectedTopics.length < MIN_MEME_VIBE_SELECTIONS
              ? `${selectedTopics.length} of ${MIN_MEME_VIBE_SELECTIONS} Selected`
              : `${selectedTopics.length} Selected`}
          </StyledText>
          <View style={styles.saveButton}>
            <IconButton
              colorScheme="darkblue"
              icon={<ForwardIcon size={20} />}
              isDisabled={selectedTopics.length < MIN_MEME_VIBE_SELECTIONS}
              size="lg"
              onPress={saveMemeSeeds}
            />
          </View>
        </View>
      </Show>
    </View>
  );
};

export default Form;

const TooltipView = ({
  onCrossPress,
  data,
  isLeftSide,
  toggleSeed,
  selectedChips,
}: TooltipProps) => {
  const isSelected = (tagId: number) => selectedChips.includes(tagId);
  return (
    <View style={styles.tooltipWrapper}>
      <View style={styles.tooltipInsideWrap}>
        <StyledText
          style={{ color: colors.typography.vampireBlack }}
          variant="b2-m"
        >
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
              isSelected(item.tagId)
                ? {
                    backgroundColor: colors.background.tidalGreen,
                    borderColor: colors.greenShades.greenDull1,
                  }
                : null,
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
  );
};
