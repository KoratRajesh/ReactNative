import { Chip } from '@components';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useCallback, useContext } from 'react';
import {
  SelectedSectionSetterContext,
  SelectedSectionTypes,
  SelectedSectionValueContext,
} from '../../providers';
import { SectionType } from '../../types';

const ChipSection = () => {
  const complimentableSections = useContext(SelectedSectionValueContext);
  const setComplimentableSections = useContext(SelectedSectionSetterContext);
  const onPressChip = useCallback(
    (id: SectionType) => {
      if (!complimentableSections || !setComplimentableSections) return;
      const updatedMap: SelectedSectionTypes.ProviderValue = new Map<
        SectionType,
        SelectedSectionTypes.ProviderData
      >();
      complimentableSections.forEach((providerData, providerId) => {
        // Clone the provider data to avoid mutating the original object
        const updatedProviderData = { ...providerData };

        // Update isSelected based on the id
        updatedProviderData.isSelected = providerId === id;

        // Add the updated provider data to the new map
        updatedMap.set(providerId, updatedProviderData);
      });

      setComplimentableSections(updatedMap);
    },
    [complimentableSections, setComplimentableSections]
  );
  if (!complimentableSections || !setComplimentableSections) return null;
  const sectionArray = Array.from(complimentableSections);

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
