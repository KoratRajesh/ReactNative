import { useRef } from 'react';
import EmptyFieldCard from '../EmptyFieldCard';
import { BottomSheet, BottomSheetRef } from '@components';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import Toast from 'react-native-toast-message';
import DatingIntentionSheet from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/DatingIntentionSheet';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const EmptyDatingGoals = ({ onSuccess }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const queryClient = useQueryClient();
  const { data: datingIntentions } = useUserDetailsQuery({
    select: (data) => data.datingIntentions,
  });

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
        QueryKeyGenerator.SchmoozedYouFilterField(),
        (prev: SchmoozedYouFilterFieldFlags) => {
          return {
            ...prev,
            isDatingIntentionsUpdated: true,
          };
        }
      );
      onSuccess();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save dating goal. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  const onSave = (label: string) => {
    mutateAsync({ datingIntentions: label });
  };

  const onTapAddNow = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouEmptyfilter,
      eventName: 'Add now button',
      properties: {
        filter: 'Dating goal',
      },
    });
    openBottomSheet();
  };

  return (
    <>
      <EmptyFieldCard field="dating goals" onTapAddNow={onTapAddNow} />
      <BottomSheet ref={bottomSheetRef} name="datingIntentions">
        <DatingIntentionSheet
          initialData={datingIntentions}
          isForUpdate={false}
          isLoading={isLoading}
          title="Add your dating goals to use this filter"
          onPress={onSave}
        />
      </BottomSheet>
    </>
  );
};

export default EmptyDatingGoals;
