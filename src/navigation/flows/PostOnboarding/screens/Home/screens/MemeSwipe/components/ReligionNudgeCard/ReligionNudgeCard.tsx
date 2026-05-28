import { useFetchInitData, useUserDetailsMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useState } from 'react';
import Toast from 'react-native-toast-message';
import SelectionChip from '../SelectionCardWrapper/SelectionChip';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import SelectionCardWrapper from '../SelectionCardWrapper/SelectionCardWrapper';

const ReligionNudgeCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const [selectedItem, setSelectedItem] = useState('');
  const { data: config } = useFetchInitData();
  const religions = config?.religiousBeliefChoices || [];

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            list: oldData.list.filter(
              (item) => item.bucket !== 'religion_nudge_card'
            ),
          };
        }
      );
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religion preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const handlePress = (item: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeCard,
      eventName: 'Religion selection card clicked',
      properties: { religion: item },
    });
    setSelectedItem(item);
  };

  const handleSave = () => {
    if (selectedItem) {
      mutateAsync({ religiousBelief: selectedItem });
    }
  };

  return (
    <SelectionCardWrapper
      bgSource={require('@images/meme-swipe-screen/religious-card-bg.webp')}
      eventName="Religion selection card"
      iconSource={require('@images/meme-swipe-screen/religious-beliefs-icon.webp')}
      isFirstCard={isFirstCard}
      isSaveLoading={isLoading}
      isSaveVisible={!!selectedItem}
      title="What are your Religious Beliefs?"
      onSave={handleSave}
    >
      {religions.map((item) => (
        <SelectionChip
          key={item}
          isSelected={selectedItem === item}
          label={item}
          onPress={() => handlePress(item)}
        />
      ))}
    </SelectionCardWrapper>
  );
};

export default ReligionNudgeCard;
