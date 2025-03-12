import { BottomSheet, BottomSheetRef } from '@components';
import EmptyFieldCard from '../EmptyFieldCard';
import { useRef } from 'react';
import MoreSectionSheet from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/MoreSectionSheet';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';

const EmptyReligiousBelief = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: religiousBelief = '' } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      //TODO:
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
          title="Add your religious believes to find matches with similar values"
          onPress={onSaveBelief}
        />
      </BottomSheet>
    </>
  );
};

export default EmptyReligiousBelief;
