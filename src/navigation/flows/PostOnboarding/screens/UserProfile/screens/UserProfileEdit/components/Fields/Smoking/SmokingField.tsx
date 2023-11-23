import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';

const SmokingField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: smokingHabit } = useUserDetailsQuery({
    select: (data) => data.smokingHabit,
  });
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1:
          'Failed to save smokingHabit preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  const onSave = (label: string) => {
    mutateAsync({ smokingHabit: label });
  };
  return (
    <>
      <BasicDetailsTile
        field={'Smoking'}
        value={smokingHabit}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="smokingSheet">
        <MoreSectionSheet
          field="Smoke"
          initialData={smokingHabit}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet>
    </>
  );
};

export default SmokingField;
