import Constants from 'expo-constants';
import { useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowIcon, PrimaryButton, Show, StyledText } from '@components';

import {
  useMemeSeedsQueryV2,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import { MemeCategorySection, SeedData } from '@api/v3/tags/types';
import FastImage from '@d11/react-native-fast-image';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import Toast from 'react-native-toast-message';
import MemevibeSubtopicView from '../MemevibeSubtopicView';
import type { Props } from './types';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const Form = ({ onSubmit, flow, hideLoading }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const bottomMenuStyle = { paddingBottom: bottom + dimensions[4] };
  const [selectedSeeds, setSelectedSeeds] = useState<number[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<number[]>([]);
  const [selectedSubTopics, setSelectedSubTopics] = useState<number[]>([]);
  const [selectedExpandCategory, setSelectedExpandCategory] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const { data: userData } = useUserDetailsQuery();
  const { data: welcomeData } = useWelcomeApiQuery();
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const isDataInitializedRef = useRef(false);
  const { data: categorySeeds = [] } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
    onSuccess: (data) => {
      if (!isDataInitializedRef.current) {
        const newSelectedSeedArray: number[] = [];
        const newSelectedTopics: number[] = [];
        const newSelectedSubTopics: number[] = [];
        data.forEach((item) => {
          item.topics.forEach((seed) => {
            if (seed.isFollowed) {
              newSelectedSeedArray.push(seed.tagId);
              newSelectedTopics.push(seed.tagId);
            }
            seed.subtopics?.forEach((subtopic) => {
              if (subtopic.isFollowed) {
                newSelectedSeedArray.push(subtopic.tagId);
                newSelectedSubTopics.push(subtopic.tagId);
              }
            });
          });
        });
        setSelectedSeeds(newSelectedSeedArray);
        setSelectedTopics(newSelectedTopics);
        setSelectedSubTopics(newSelectedSubTopics);
        isDataInitializedRef.current = true;
      }
    },
  });

  const { mutate } = useUserDetailsMutation({
    onSuccess: () => {
      if (!hideLoading && onSubmit) {
        onSubmit();
      }
      if (flow === 'onboarding') {
        setSuccessStatus('matchPreferences');
      }
    },
  });
  const saveMemeSeeds = () => {
    if (selectedSeeds.length < MIN_MEME_VIBE_SELECTIONS) {
      Toast.show({
        visibilityTime: 3000,
        text1: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics`,
        type: 'warningToast',
      });
    } else {
      if (flow === 'onboarding') {
        const uploadObj = {};
        storeStepStatusLocally('memeVibe', {
          memeVibeIds: selectedSeeds,
          memeFilterIds: [],
          memeLanguageIds: [],
        });
        const failedKeysWithValues = getFailedKeysWithValues('memeVibe');
        const { ...updatedFailedKeysWithValues } = failedKeysWithValues;
        uploadObj['onboardingStatus'] = 'MEMEVIBE';
        uploadObj['isOnboarding'] = true;
        Object.assign(uploadObj, updatedFailedKeysWithValues);
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingMemeVibe,
          eventName: 'Selected topics',
          properties: {
            topics_selected: selectedTopics.length,
            sub_topics_selected: selectedSubTopics.length,
            source:
              welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
            onboarding_mode: userData?.flowName,
          },
        });
        mutate(uploadObj);
        if (hideLoading && onSubmit) {
          onSubmit();
        }
      }
    }
  };

  const toggleSeed = (
    seedItem: SeedData,
    isSelected: boolean,
    isMainTopic: boolean,
    index: number
  ) => {
    if (!seedItem) return;
    setSelectedSeeds((prevSeeds) => {
      let newSeeds = [...prevSeeds];
      if (isSelected) {
        if (seedItem.subtopics?.length ?? 0 > 0) {
          setSelectedExpandCategory(seedItem.tagId);
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({
              index,
              animated: true,
              viewPosition: 0.5,
            });
          }, 200);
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

  const renderSectionItem = ({
    item,
    index,
  }: {
    item: MemeCategorySection;
    index: number;
  }) => (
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
                    toggleSeed(firstSeedItem, isSelected, true, index);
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
                      toggleSeed(secondSeedItem, isSelected, true, index);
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
  const isDisabled = selectedTopics.length < MIN_MEME_VIBE_SELECTIONS;

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <ProfileProgressBar flowName={userData?.flowName} stepName="MemeVibe" />
        <View style={styles.header}>
          <StyledText variant="h2">Pick your meme vibe</StyledText>
          <StyledText style={styles.headerDescription} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more topics
          </StyledText>
        </View>
      </View>
      <View style={styles.contentWrapper}>
        <FlatList
          ref={flatListRef}
          data={categorySeeds}
          keyExtractor={(item, index) => `section-${index}`}
          renderItem={renderSectionItem}
        />
      </View>
      <Show when={selectedTopics.length > 0}>
        <View
          style={[
            styles.bottomMenu,
            bottomMenuStyle,
            { flexDirection: 'column' },
          ]}
        >
          <StyledText>
            {selectedTopics.length < MIN_MEME_VIBE_SELECTIONS
              ? `${selectedTopics.length} of ${MIN_MEME_VIBE_SELECTIONS} Selected`
              : `${selectedTopics.length} Selected`}
          </StyledText>
          <View style={{ width: '100%', marginTop: dimensions[3] }}>
            <PrimaryButton
              isDisabled={isDisabled}
              label="Continue"
              size="xl"
              onPress={saveMemeSeeds}
            />
          </View>
          {/* <View style={styles.bottomMenuLeftPlaceholder} />
            <StyledText>
              {selectedTopics.length < MIN_MEME_VIBE_SELECTIONS
                ? `${selectedTopics.length} of ${MIN_MEME_VIBE_SELECTIONS} Selected`
                : `${selectedTopics.length} Selected`}
            </StyledText>
            <View style={styles.saveButton}>
              <TopNavIconButton
                withBackground
                colorScheme="blue"
                isDisabled={isDisabled}
                size="xl"
                icon={
                  <ArrowIcon
                    size={dimensions[5]}
                    color={
                      isDisabled
                        ? colors.divider.dividerBlueDiv
                        : colors.common.white
                    }
                  />
                }
                onPress={saveMemeSeeds}
              />
            </View> */}
        </View>
      </Show>
    </View>
  );
};

export default Form;
