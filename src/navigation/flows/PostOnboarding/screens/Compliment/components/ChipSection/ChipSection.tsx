import { Chip } from '@components';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useCallback } from 'react';
import { SectionType } from '../../types';
import { useQueryClient } from '@providers';
import { LocalComplimentData, useLocalComplimentData } from '@hooks';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';

const ChipSection = ({ complimentableSections }: Props) => {
  const queryClient = useQueryClient();
  const { data: localComplimentData } = useLocalComplimentData();

  const onPressChip = useCallback(
    (id: SectionType) => {
      console.log({ id });
      if (!localComplimentData) return;

      if (localComplimentData.currentCompliment.id === id) return;

      const mapCopy = new Map(localComplimentData.complimentableSections);

      mapCopy.forEach((providerData, providerId) => {
        // Clone the provider data to avoid mutating the original object
        const updatedProviderData = { ...providerData };

        // Update isSelected based on the id
        updatedProviderData.isSelected = providerId === id;

        // Add the updated provider data to the new map
        mapCopy.set(providerId, updatedProviderData);
      });
      console.log({ mapCopy });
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
  const sectionArray = Array.from(complimentableSections ?? []);

  return (
    <View style={styles.chipWrapper}>
      <ScrollView
        horizontal
        contentContainerStyle={{ gap: 12 }}
        keyboardShouldPersistTaps={'handled'}
        showsHorizontalScrollIndicator={false}
      >
        {sectionArray.map((section) => {
          const details = section[1];
          console.log(details.isSelected);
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
