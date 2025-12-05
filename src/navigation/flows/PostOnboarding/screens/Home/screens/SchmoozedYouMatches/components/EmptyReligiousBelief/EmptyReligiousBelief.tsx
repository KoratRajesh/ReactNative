import { BottomSheet, BottomSheetRef } from '@components';
import EmptyFieldCard from '../EmptyFieldCard';
import { useRef } from 'react';
import MoreSectionSheet from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/MoreSectionSheet';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const EmptyReligiousBelief = ({ onSuccess }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const queryClient = useQueryClient();
  const { data: religiousBelief = '' } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
        QueryKeyGenerator.SchmoozedYouFilterField(),
        (prev: SchmoozedYouFilterFieldFlags) => {
          return {
            ...prev,
            isReligiousBeliefUpdated: true,
          };
        }
      );
      onSuccess();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const onSaveBelief = (label: string) => {
    mutateAsync({ religiousBelief: label });
  };

  const onTapAddNow = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouEmptyfilter,
      eventName: 'Add now button',
      properties: {
        filter: 'Religious belief',
      },
    });
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <EmptyFieldCard field="religious belief" onTapAddNow={onTapAddNow} />
      <BottomSheet ref={bottomSheetRef} name="religionSheet">
        <MoreSectionSheet
          field="Religion"
          initialData={religiousBelief}
          isLoading={isLoading}
          source="schmoozed_you_screen"
          title="Add your religious believes to find matches with similar values"
          onPress={onSaveBelief}
        />
      </BottomSheet>
    </>
  );
};

export default EmptyReligiousBelief;
