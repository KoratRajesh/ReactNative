import { Chip } from '@components';
import { Animated, FlatList, View } from 'react-native';
import styles from './styles';
import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@providers';
import {
  ComplimentItemData,
  LocalComplimentData,
  useLocalComplimentData,
} from '@hooks';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { itemProps, Props } from './types';
import { colors } from '@foundation';
import remoteConfig from '@react-native-firebase/remote-config';
import { SectionType } from '@api/v1';

const ChipSection = ({ eligibleForAiCompliment, captionAdded }: Props) => {
  const queryClient = useQueryClient();
  const { data: localComplimentData } = useLocalComplimentData();
  const tabListRef = useRef<FlatList>(null);
  const firstTimeRef = useRef(true);
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';

  const sectionArray = Array.from(
    localComplimentData?.complimentableSections ?? []
  );

  const scrollToTab = useCallback(
    (index: number) => {
      if (sectionArray.length > index) {
        tabListRef.current?.scrollToIndex({
          index,
          animated: true,
          viewPosition: 0.3,
        });
      }
    },
    [sectionArray.length]
  );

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
          caption_added: captionAdded ? 'yes' : 'no',
        },
      });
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
      captionAdded,
      eligibleForAiCompliment,
      localComplimentData,
      queryClient,
      scrollToTab,
      userType,
    ]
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
  }, [scrollToTab, sectionArray]);

  const renderHeaderList = ({ item, index }: itemProps) => {
    const details = item[1];
    return (
      <Chip
        key={details.id}
        isSelected={details.isSelected}
        label={details.title}
        selectedTextColor={colors.greenShades.gShadesGreen_3}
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
        onViewableItemsChanged={() => {}}
        onScrollToIndexFailed={(info) => {
          setTimeout(() => {
            if (sectionArray.length > info.index) {
              tabListRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0.3,
              });
            }
          }, 500);
        }}
      />
    </View>
  );
};

export default ChipSection;
