import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';

const DrinkingField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: drinkingHabit } = useUserDetailsQuery({
    select: (data) => data.drinkingHabit,
  });
  const { mutateAsync } = useUserDetailsMutation({
    onError: () => {
      Toast.show({
        text1: 'Failed to save drinking preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  const onSave = (label: string) => {
    mutateAsync({ drinkingHabit: label });
    bottomSheetRef.current?.dismiss();
  };
  return (
    <>
      <BasicDetailsTile
        field={'Drinking'}
        value={drinkingHabit}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="drinkingSheet">
        <MoreSectionSheet field="Drinking" onPress={onSave} />
      </BottomSheet>
    </>
  );
};

export default DrinkingField;
