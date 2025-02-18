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

  // const queryClient = useQueryClient();
  const { setSuccessStatus, getFailedKeysWithValues } =
    useOnboardingStepsCompletion();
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
    if (selectedSeeds.size < MIN_MEME_VIBE_SELECTIONS) {
      Toast.show({
        text1: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics`,
        type: 'warningToast',
      });
    } else {
      const parsedSelectedSeeds: Array<SeedData> = [];
      selectedSeeds.forEach((seed) => {
        parsedSelectedSeeds.push(seed);
      });
      //store memeSeeds in UserProfile
      // queryClient.setQueryData(
      //   QueryKeyGenerator.SelfUser(),
      //   (oldData: UserProfile) => {
      //     return {
      //       ...oldData,
      //       memeSeedItems: parsedSelectedSeeds,
      //     };
      //   }
      // );
      const uploadObj = {
        // memeSeedItems: parsedSelectedSeeds,
      };
      const seedIds: number[] =
        parsedSelectedSeeds?.map((seed) => seed.tagId) || [];
      if (flow === 'onboarding') {
        uploadObj['onboardingStatus'] = 'MEMEVIBE';
        uploadObj['isOnboarding'] = true;
        Object.assign(uploadObj, getFailedKeysWithValues('memeVibe'));
      }
      mutate(uploadObj);
      seedMutate({
        language_seeds: [],
        filter_seeds: [],
        meme_vibe_seeds: seedIds,
      });
      if (hideLoading && onSubmit) {
        onSubmit();
      }
    }
  };

  const hasSelectedEnoughSeeds = selectedSeeds.size >= MIN_MEME_VIBE_SELECTIONS;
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
          const toggleSeed = (seedItem: SeedData, isSelected: boolean) => {
            if (!seedItem) return;
            setSelectedSeedsData(({ seeds }) => {
              if (isSelected) {
                if (seedItem.subtopics?.length ?? 0 > 0) {
                  setSelectedExpandCategory(seedItem.tagId);
                }
                seeds.set(seedItem.tagId, seedItem);
              } else {
                seeds.delete(seedItem.tagId);
              }
              return { seeds };
            });
          };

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
                  index={categoryIndex}
                  onCrossPress={() => setSelectedExpandCategory(0)}
                />
              </Show>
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
      <View style={styles.headerWrapper}>
        <ProfileProgressBar progress={9} />
        <View style={styles.header}>
          <StyledText variant="h3">😆 Pick your meme vibe</StyledText>
          <StyledText style={styles.headerDescription} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more categories
          </StyledText>
        </View>
      </View>
      <View style={styles.contentWrapper}>
        <View style={styles.listWrapper}>
          <FlatList
            data={categorySeeds}
            keyExtractor={(item, index) => `section-${index}`}
            renderItem={renderSectionItem}
          />
        </View>
      </View>
      <Show when={hasSelectedEnoughSeeds}>
        <View style={[styles.bottomMenu, bottomMenuStyle]}>
          <View style={styles.bottomMenuLeftPlaceholder} />
          <StyledText>{selectedSeeds.size} Selected</StyledText>
          <View style={{ paddingTop: 4 }}>
            <IconButton
              icon={<ForwardIcon size={20} />}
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

const TooltipView = ({ onCrossPress, data, index }: TooltipProps) => {
  const [selectedChips, setSelectedChips] = useState<number[]>([]);

  const handleToggleChip = (item: number) => {
    setSelectedChips((prevSelected) =>
      prevSelected.includes(item)
        ? prevSelected.filter((chip) => chip !== item)
        : [...prevSelected, item]
    );
  };
  const isSelected = (item: number) => selectedChips.includes(item);

  return (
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
            onPress={() => handleToggleChip(item.tagId)}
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
        style={
          index % 2 === 0 ? styles.leftTooltipIcon : styles.rightTooltipIcon
        }
      >
        <Tip color={colors.primary.blueShadesBlue_10} size={12} />
      </View>
    </View>
  );
};
