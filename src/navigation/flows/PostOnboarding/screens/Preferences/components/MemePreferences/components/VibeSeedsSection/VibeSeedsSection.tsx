import {
  forwardRef,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import {
  ArrowIcon,
  CrossIcon,
  Show,
  MinusIcon,
  // Experimental_ImageWithDetailTile as ExperimentalImageWithDetailTile,
  StyledText,
} from '@components';

import { useMemeSeedsQuery } from '@hooks';

import styles from './styles';

import type { MemeSeed } from '@types';
import type { Props, TooltipProps } from './types';
import { SeedRef } from '../../types';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors, dimensions } from '@foundation';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const VibeSeedsSection = forwardRef<SeedRef, Props>(
  ({ setIsPreferenceChanged }, ref) => {
    const isDataInitializedRef = useRef(false);

    const { data = [] } = useMemeSeedsQuery({
      select: (data) => data.vibeSeeds,
      onSuccess: (data) => {
        if (!isDataInitializedRef.current) {
          const newSelectedSeedMap = new Map<number, MemeSeed>();
          data.forEach((seed) => {
            if (seed.isFollowed) {
              newSelectedSeedMap.set(seed.id, seed);
            }
          });
          setSelectedSeedsData({ seeds: newSelectedSeedMap });

          isDataInitializedRef.current = true;
        }
      },
    });

    const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
      seeds: new Map<number, MemeSeed>(),
    }));
    const { seeds: selectedSeeds } = selectedSeedsData;

    useEffect(() => {
      if (isDataInitializedRef.current && selectedSeeds.size < 1) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          type: 'infoIconToast',
          props: {
            text: 'Select at least 3 topics to continue',
          },
          position: 'bottom',
        });
      }
    }, [selectedSeeds.size]);

    useImperativeHandle(ref, () => ({
      getSelectedSeeds: () => {
        return selectedSeeds;
      },
    }));

    const [selectedExpandCategory, setSelectedExpandCategory] = useState('');
    const newData = [
      {
        section: 'Sports',
        categories: [
          {
            id: 1,
            title: 'Cricket',
            subcategories: ['Test Match', 'One Day', 'T20'],
          },
          {
            id: 2,
            title: 'Football',
            subcategories: ['Premier League', 'La Liga', 'World Cup'],
          },
          {
            id: 3,
            title: 'Footbalw',
            subcategories: ['Premier League', 'La Liga', 'World Cup'],
          },
        ],
      },
      {
        section: 'Entertainment',
        categories: [
          {
            id: 4,
            title: 'Movies',
            subcategories: ['Hollywood', 'Bollywood', 'Independent Films'],
          },
          {
            id: 5,
            title: 'Music',
            subcategories: ['Rock', 'Pop', 'Classical'],
          },
        ],
      },
      {
        section: 'Education',
        categories: [
          {
            id: 6,
            title: 'Programming',
            subcategories: ['JavaScript', 'Python', 'Dart'],
          },
          {
            id: 7,
            title: 'Mathematics',
            subcategories: ['Algebra', 'Calculus', 'Geometry'],
          },
        ],
      },
    ];

    const renderSection = () => {
      return newData.map((sectionItem, sectionIndex) => (
        <View key={`section-${sectionIndex}`} style={styles.listLineGap}>
          <StyledText variant="b1-m">{sectionItem.section}</StyledText>
          {sectionItem.categories.map((_, categoryIndex) => {
            if (categoryIndex % 2 === 0) {
              const firstSeedItem = sectionItem.categories[categoryIndex];
              const isFirstSeedSelected = selectedSeeds.has(firstSeedItem.id);
              const secondSeedItem =
                sectionItem.categories[categoryIndex + 1] ?? null;
              const isSecondSeedSelected = secondSeedItem
                ? selectedSeeds.has(secondSeedItem.id)
                : false;

              const toggleSeed = (
                seedItem: {
                  id: number;
                  title: string;
                  subcategories: string[];
                } | null,
                isSelected: boolean
              ) => {
                if (!seedItem) return;
                setSelectedSeedsData(({ seeds }) => {
                  if (isSelected) {
                    setSelectedExpandCategory(seedItem.title);
                    seeds.set(seedItem.id, seedItem);
                  } else {
                    seeds.delete(seedItem.id);
                  }
                  return { seeds };
                });
                setIsPreferenceChanged(true);
              };

              return (
                <View key={firstSeedItem.id} style={styles.row}>
                  {renderSeedTile(
                    firstSeedItem,
                    isFirstSeedSelected,
                    (isSelected) => toggleSeed(firstSeedItem, isSelected)
                  )}
                  {renderSeedTile(
                    secondSeedItem,
                    isSecondSeedSelected,
                    (isSelected) => toggleSeed(secondSeedItem, isSelected)
                  )}
                  <Show when={selectedExpandCategory === firstSeedItem.title}>
                    <TooltipView
                      onCrossPress={() => {
                        setSelectedExpandCategory('');
                      }}
                    />
                  </Show>
                </View>
              );
            }
            return null;
          })}
        </View>
      ));
    };

    const renderSeedTile = (
      seedItem: { id: number; title: string; subcategories: string[] } | null,
      isSelected: boolean,
      toggleSeed: (isSelected: boolean) => void
    ) => {
      if (!seedItem) return <View style={styles.emptyWrapper} />;

      return (
        <Pressable
          style={[styles.cardWrapper, isSelected && styles.selectedWrapper]}
          onPress={() => {
            if (isSelected) setSelectedExpandCategory('');
            toggleSeed(!isSelected);
          }}
        >
          <FastImage
            source={require('@images/phone-number-screen/doge.webp')}
            style={styles.gif}
          />
          <StyledText style={styles.chipTitle} variant="b2-m">
            {seedItem.title}
          </StyledText>
          <Show
            when={selectedExpandCategory !== seedItem.title && isSelected}
            fallback={
              <Pressable
                style={[
                  {
                    transform: [
                      {
                        rotate:
                          seedItem.title === selectedExpandCategory
                            ? '0deg'
                            : '90deg',
                      },
                    ],
                  },
                  styles.dropdownIcon,
                ]}
                onPress={() => {
                  if (!isSelected) toggleSeed(true);
                  setSelectedExpandCategory(
                    selectedExpandCategory === seedItem.title
                      ? ''
                      : seedItem.title
                  );
                }}
              >
                {seedItem.title === selectedExpandCategory ? (
                  <MinusIcon color={colors.primary.yaleBlue} size={12} />
                ) : (
                  <ArrowIcon color={colors.primary.yaleBlue} size={12} />
                )}
              </Pressable>
            }
          >
            <View />
          </Show>
        </Pressable>
      );
    };

    const renderedTiles: ReactNode[] = [];
    for (let index = 0; index < data.length; index += 2) {
      const firstSeedItem = data[index];
      const isFirstSeedSelected = selectedSeeds.has(firstSeedItem.id);
      const secondSeedItem = data[index + 1] ?? null;
      const isSecondSeedSelected = secondSeedItem
        ? selectedSeeds.has(secondSeedItem.id)
        : false;

      const toggleSeed = (seedItem: MemeSeed | null, isSelected: boolean) => {
        if (!seedItem) return;
        setSelectedSeedsData(({ seeds }) => {
          if (isSelected) {
            seeds.set(seedItem.id, seedItem);
          } else {
            seeds.delete(seedItem.id);
          }
          return { seeds };
        });
        setIsPreferenceChanged(true);
      };

      renderedTiles.push(
        <View key={firstSeedItem.id} style={styles.row}>
          {renderSeedTile(firstSeedItem, isFirstSeedSelected, (isSelected) =>
            toggleSeed(firstSeedItem, isSelected)
          )}
          {renderSeedTile(secondSeedItem, isSecondSeedSelected, (isSelected) =>
            toggleSeed(secondSeedItem, isSelected)
          )}
        </View>
      );
    }

    /*const renderedTiless = data.map((seed) => {
      const toggleSeed = () => {
        setSelectedSeedsData(({ seeds }) => {
          if (seeds.has(seed.id)) {
            seeds.delete(seed.id);
          } else {
            seeds.set(seed.id, seed);
          }
          return { seeds };
        });
        setIsPreferenceChanged(true);
      };
      return (
        <Pressable key={seed.id} onPress={toggleSeed}>
          <ExperimentalImageWithDetailTile
            description={seed.description}
            imageUrl={seed.imageUrl}
            isNew={seed.isNew}
            isSelected={selectedSeeds.has(seed.id)}
            scrolledToSeed={vibeSeed == seed.serverName}
            title={seed.name}
          />
        </Pressable>
      );
    });*/

    return (
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <StyledText variant="h4">Meme vibe</StyledText>
          <StyledText style={styles.text} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more categories
          </StyledText>
        </View>
        {/* {renderedTiless} */}
        <View style={styles.listWrapper}>{renderSection()}</View>
      </View>
    );
  }
);

export default VibeSeedsSection;

const TooltipView = ({ onCrossPress }: TooltipProps) => {
  const data = ['Chip 1', 'Chip 2', 'long name'];
  const [selectedChips, setSelectedChips] = useState<string[]>([]);

  const handleToggleChip = (item: string) => {
    setSelectedChips((prevSelected) =>
      prevSelected.includes(item)
        ? prevSelected.filter((chip) => chip !== item)
        : [...prevSelected, item]
    );
  };
  const isSelected = (item: string) => selectedChips.includes(item);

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
              {},
              isSelected(item)
                ? {
                    backgroundColor: colors.background.tidalGreen,
                    borderColor: colors.greenShades.greenDull1,
                  }
                : null,
            ]}
            onPress={() => handleToggleChip(item)}
          >
            <StyledText
              variant="c1-m"
              style={
                isSelected(item)
                  ? { color: colors.typography.vampireBlack }
                  : { color: colors.typography.onyx }
              }
            >
              {item}
            </StyledText>
          </Pressable>
        ))}
      </View>
      <View style={styles.leftTooltipIcon}>
        <Tip color={colors.primary.blueShadesBlue_10} size={12} />
      </View>
    </View>
  );
};
