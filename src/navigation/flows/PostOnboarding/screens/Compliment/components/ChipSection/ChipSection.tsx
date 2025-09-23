import { BotIcon, Chip } from '@components';
import { Animated, FlatList, View } from 'react-native';
import styles from './styles';
import { useCallback, useEffect, useRef } from 'react';
import { SectionType } from '../../types';
import { useQueryClient } from '@providers';
import {
  ComplimentItemData,
  LocalComplimentData,
  useLocalComplimentData,
} from '@hooks';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { itemProps, Props } from './types';
import { colors, dimensions } from '@foundation';
import remoteConfig from '@react-native-firebase/remote-config';
import { useAiComplimentNudgeSheet } from '../../hooks';

const ChipSection = ({ eligibleForAiCompliment, userId }: Props) => {
  const queryClient = useQueryClient();
  const { data: localComplimentData } = useLocalComplimentData();
  const tabListRef = useRef<FlatList>(null);
  const firstTimeRef = useRef(true);
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';
  const { markAiButtonClicked } = useAiComplimentNudgeSheet();

  const onPressChip = useCallback(
    (id: SectionType, index: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.RizzCenter,
        eventName: 'compliments tab',
        properties: {
          tab: id,
          screen_ab_exp_variant: userType,
          screen_ab_exp_name: 'ai_compliment_variant',
          screen_ab_platform: 'Firebase',
          eligible_for_ai_compliment: eligibleForAiCompliment,
        },
      });
      if (id === 'AI_HELP') {
        markAiButtonClicked(userId);
      }
      if (!localComplimentData) return;

      if (localComplimentData.currentCompliment.id === id) return;

      const mapCopy = new Map<SectionType, ComplimentItemData>();
      localComplimentData.complimentableSections.forEach((section, key) => {
        mapCopy.set(key, { ...section, isSelected: id === key });
      });
      scrollToTab(index);
      queryClient.setQueryData(
        QueryKeyGenerator.LocalComplimentData(),
        (prev: LocalComplimentData) => {
          return {
            ...prev,
            complimentableSections: mapCopy,
            currentCompliment: mapCopy.get(id),
          };
        }
      );
    },
    [
      eligibleForAiCompliment,
      localComplimentData,
      markAiButtonClicked,
      queryClient,
      userId,
      userType,
    ]
  );
  const sectionArray = Array.from(
    localComplimentData?.complimentableSections ?? []
  );

  useEffect(() => {
    if (firstTimeRef.current) {
      let timeout: NodeJS.Timeout;
      const index = sectionArray.findIndex(
        (complimentData) => complimentData[1].isSelected
      );
      if (index > 0) {
        timeout = setTimeout(() => {
          scrollToTab(index);
          firstTimeRef.current = false;
        }, 500);
      } else {
        firstTimeRef.current = false;
      }
      return () => {
        clearTimeout(timeout);
      };
    }
  }, [sectionArray]);

  const scrollToTab = (index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.3,
    });
  };

  const renderHeaderList = ({ item, index }: itemProps) => {
    const details = item[1];
    return (
      <Chip
        key={details.id}
        iconPosition="left"
        isSelected={details.isSelected}
        label={details.title}
        selectedTextColor={colors.greenShades.gShadesGreen_3}
        icon={
          details.id === 'AI_HELP' ? (
            <BotIcon size={dimensions[4]} />
          ) : undefined
        }
        onPress={() => onPressChip(details.id, index)}
      />
    );
  };

  return (
    <View style={styles.listWrap}>
      <Animated.FlatList
        ref={tabListRef}
        horizontal
        contentContainerStyle={styles.chipWrapper}
        data={sectionArray}
        keyExtractor={(index) => `${index}`}
        keyboardShouldPersistTaps={'handled'}
        renderItem={renderHeaderList}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

export default ChipSection;
