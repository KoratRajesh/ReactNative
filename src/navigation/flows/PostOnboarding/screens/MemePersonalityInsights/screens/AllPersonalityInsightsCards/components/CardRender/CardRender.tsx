import { useWindowDimensions } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';
import { colors, dimensions } from '@foundation';
import {
  CrossIcon,
  IconButton,
  PlusIcon,
  Show,
  SortableList,
  StyledText,
} from '@components';
import { styles } from './styles';
import type {
  CrossButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { Positions } from '@components/shared/SortableList/config';
import { areObjectsEqual } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PersonalityInsightReorderCard } from '../../../../components';

const CardRender = ({
  insights,
  onTapAddInsights,
  onTapRemoveInsite,
  onShuffleInsights,
  isLoading,
  showAddCard,
}: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[12], bottom),
  };

  const dataToRender = useCallback(() => {
    const insightsWithAddCard =
      insights.length < 10 && showAddCard
        ? [
            ...insights,
            {
              id: -1,
              insightText: '',
              highlightWords: [],
              pattern: '',
              graphic: '',
              gradient: [],
              status: '',
              shareUrl: '',
            },
          ]
        : insights;
    return insightsWithAddCard;
  }, [insights, showAddCard]);

  const finalSetOfInsights = dataToRender();
  const getCardKey = (insightId: number, index: number) =>
    insightId === -1 ? `placeholder-${index}` : `${insightId}-${index}`;
  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...finalSetOfInsights.map((insight, index) => ({
        [getCardKey(insight.id, index)]: index,
      }))
    )
  );
  const initialPositionRef = useRef<Positions>(positions.value);

  const shuffleImages = useCallback(
    (newPositions: Positions) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const positionsRemainedSame = areObjectsEqual(
        newPositions,
        initialPositionRef.current
      );
      if (!positionsRemainedSame) {
        onShuffleInsights(newPositions, initialPositionRef.current);
        initialPositionRef.current = newPositions;
      }
    },
    [onShuffleInsights]
  );

  const renderCards = finalSetOfInsights.map((insight, index) => {
    const cardKey = getCardKey(insight.id, index);
    return (
      <RenderCard
        key={cardKey}
        id={cardKey}
        index={index}
        insightData={insight}
        onTapAdd={onTapAddInsights}
        onTapRemove={() => onTapRemoveInsite(insight.id)}
      />
    );
  });

  useEffect(() => {
    if (!isLoading) {
      positions.value = Object.assign(
        {},
        ...finalSetOfInsights.map((insight, index) => ({
          [getCardKey(insight.id, index)]: index,
        }))
      );
    }
  }, [finalSetOfInsights, isLoading, positions]);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <SortableList
        isEditingEnabled={!isLoading}
        positions={positions}
        onDragEnd={shuffleImages}
        onActivated={() =>
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        }
      >
        {renderCards}
      </SortableList>
    </View>
  );
};

const RenderCard = ({
  id,
  insightData,
  onTapRemove,
  onTapAdd,
}: RenderCardProps) => {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = screenWidth - 40;
  const cardHeight = cardWidth * 1.25;

  return (
    <Pressable
      style={[styles.card, { width: cardWidth, height: cardHeight }]}
      onPress={() => {
        if (id.includes('placeholder-')) onTapAdd();
      }}
    >
      <Show
        when={id.includes('placeholder-')}
        fallback={
          <>
            <View style={[styles.image, { ...StyleSheet.absoluteFillObject }]}>
              <PersonalityInsightReorderCard insight={insightData} />
            </View>
            <RemoveButton onPress={onTapRemove} />
          </>
        }
      >
        <View style={styles.addInsightWrap}>
          <PlusButton onTaoAddInsights={onTapAdd} />
          <StyledText style={styles.addInsiteText}>
            Add more insights
          </StyledText>
        </View>
      </Show>
    </Pressable>
  );
};

const RemoveButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        showShadow
        colorScheme="blue"
        icon={<CrossIcon color={colors.common.white} size={dimensions[2.5]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};

const PlusButton = ({ onTaoAddInsights }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <IconButton
        icon={<PlusIcon size={dimensions[4]} />}
        onPress={onTaoAddInsights}
      />
    </View>
  );
};

export default CardRender;
