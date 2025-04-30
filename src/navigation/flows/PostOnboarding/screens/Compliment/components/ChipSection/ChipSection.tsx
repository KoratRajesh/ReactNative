import { Chip } from '@components';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useCallback } from 'react';
import { SectionType } from '../../types';
import { useQueryClient } from '@providers';
import {
  ComplimentItemData,
  LocalComplimentData,
  useLocalComplimentData,
} from '@hooks';
import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const ChipSection = () => {
  const queryClient = useQueryClient();
  const { data: localComplimentData } = useLocalComplimentData();

  const onPressChip = useCallback(
    (id: SectionType) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'compliments tab',
        properties: {
          section: id,
        },
      });
      if (!localComplimentData) return;

      if (localComplimentData.currentCompliment.id === id) return;

      const mapCopy = new Map<SectionType, ComplimentItemData>();
      localComplimentData.complimentableSections.forEach((section, key) => {
        mapCopy.set(key, { ...section, isSelected: id === key });
      });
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
    [localComplimentData, queryClient]
  );
  const sectionArray = Array.from(
    localComplimentData?.complimentableSections ?? []
  );

  return (
    <View style={{ marginBottom: 12 }}>
      <ScrollView
        horizontal
        contentContainerStyle={styles.chipWrapper}
        keyboardShouldPersistTaps={'handled'}
        showsHorizontalScrollIndicator={false}
      >
        {sectionArray.map((section) => {
          const details = section[1];
          return (
            <Chip
              key={details.id}
              isSelected={details.isSelected}
              label={details.title}
              onPress={() => onPressChip(details.id)}
            />
          );
        })}
      </ScrollView>
    </View>
  );
};

export default ChipSection;
