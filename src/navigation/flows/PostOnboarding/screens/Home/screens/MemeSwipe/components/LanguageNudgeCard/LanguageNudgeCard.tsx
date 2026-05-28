import { useFetchInitData, useUserDetailsMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { memo, useState } from 'react';
import Toast from 'react-native-toast-message';
import SelectionChip from '../SelectionCardWrapper/SelectionChip';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import SelectionCardWrapper from '../SelectionCardWrapper/SelectionCardWrapper';

const LanguageNudgeCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const { data: config } = useFetchInitData();
  const languageChoices = config?.frequentlySelectedLanguages || [];

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      queryClient.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            list: oldData.list.filter(
              (item) => item.bucket !== 'language_nudge_card'
            ),
          };
        }
      );
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save language preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const handlePress = (item: string) => {
    setSelectedItems((prev) => {
      if (prev.includes(item)) return prev.filter((i) => i !== item);
      if (prev.length < 5) return [...prev, item];
      return prev;
    });
  };

  const handleSave = () => {
    if (selectedItems.length > 0) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName: 'Language selection card clicked',
        properties: { languages: selectedItems },
      });
      mutateAsync({ languages: selectedItems });
    }
  };

  return (
    <SelectionCardWrapper
      bgSource={require('@images/meme-swipe-screen/languages-card-bg.webp')}
      eventName="Language selection card"
      iconSource={require('@images/meme-swipe-screen/language-icon.webp')}
      isFirstCard={isFirstCard}
      isSaveLoading={isLoading}
      isSaveVisible={selectedItems.length > 0}
      subtitle={`${selectedItems.length} of 5 selected`}
      title="Select languages you know"
      onSave={handleSave}
    >
      {languageChoices.map((item) => (
        <SelectionChip
          key={item}
          isSelected={selectedItems.includes(item)}
          label={item}
          onPress={() => handlePress(item)}
        />
      ))}
    </SelectionCardWrapper>
  );
};

export default memo(LanguageNudgeCard);
