import { useFetchInitData, useUserDetailsMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Toast from 'react-native-toast-message';
import SelectionChip from '../SelectionCardWrapper/SelectionChip';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import SelectionCardWrapper from '../SelectionCardWrapper/SelectionCardWrapper';
import { dimensions } from '@foundation';

const DrinkingNudgeCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const [selectedItem, setSelectedItem] = useState('');
  const { data: config } = useFetchInitData();
  const drinkingChoices = config?.drinkingHabitChoices || [];

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            list: oldData.list.filter(
              (item) => item.bucket !== 'drinking_nudge_card'
            ),
          };
        }
      );
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save drinking preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const handlePress = (item: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeCard,
      eventName: 'Drinking selection card clicked',
      properties: { drinkingHabit: item },
    });
    setSelectedItem(item);
  };

  const handleSave = () => {
    if (selectedItem) {
      mutateAsync({ drinkingHabit: selectedItem });
    }
  };

  // Chunk choices into pairs of 2
  const chunkedChoices: string[][] = [];
  for (let i = 0; i < drinkingChoices.length; i += 2) {
    chunkedChoices.push(drinkingChoices.slice(i, i + 2));
  }

  return (
    <SelectionCardWrapper
      bgSource={require('@images/meme-swipe-screen/drink-card-bg.webp')}
      eventName="Drinking selection card"
      iconSource={require('@images/meme-swipe-screen/drinking-icon.webp')}
      isFirstCard={isFirstCard}
      isSaveLoading={isLoading}
      isSaveVisible={!!selectedItem}
      title="Do you drink?"
      onSave={handleSave}
    >
      <View style={styles.gridContainer}>
        {chunkedChoices.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((item) => (
              <SelectionChip
                key={item}
                isSelected={selectedItem === item}
                label={item}
                style={styles.chip}
                onPress={() => handlePress(item)}
              />
            ))}
          </View>
        ))}
      </View>
    </SelectionCardWrapper>
  );
};

const styles = StyleSheet.create({
  chip: { flex: 1 },
  gridContainer: {
    gap: dimensions[3],
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
    width: '100%',
  },
});

export default DrinkingNudgeCard;
