import { useRef } from 'react';
import Toast from 'react-native-toast-message';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';
import SectionUpdateSheet from '../../SectionUpdateSheet';

const DatingIntentionField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const { data: drinkingHabit = '' } = useUserDetailsQuery({
    select: (data) => data.drinkingHabit,
  });
  const hasData = drinkingHabit ? drinkingHabit.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1: 'Failed to save drinking preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };

  const openBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSave = (label: string) => {
    mutateAsync({ drinkingHabit: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };
  return (
    <>
      <BasicDetailsTile
        field={'Dating Intention'}
        value={drinkingHabit}
        onPress={onPressTile}
      />
      <BottomSheet ref={bottomSheetRef} name="drinkingSheet">
        <MoreSectionSheet
          field="DatingIntention"
          initialData={drinkingHabit}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet>
      <BottomMenuSheet ref={menuSheetRef}>
        <SectionUpdateSheet
          field="DatingIntention"
          removeCTA={() => onSave('')}
          updateCTA={openBottomSheet}
        />
      </BottomMenuSheet>
    </>
  );
};

export default DatingIntentionField;
