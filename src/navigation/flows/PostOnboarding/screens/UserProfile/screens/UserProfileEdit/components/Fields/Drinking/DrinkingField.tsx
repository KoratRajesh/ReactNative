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
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';
const field = 'Drinking';
const DrinkingField = () => {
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
    updateButtonAnalyticsFn(field);
  };
  const deleteCTA = () => {
    onSave('');
    deleteButtonAnalyticsFn(field);
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
    editTileAnalyticsFn(field, hasData);
  };
  const onSave = (label: string) => {
    mutateAsync({ drinkingHabit: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
    saveButtonAnalyticsFn(field, label);
  };
  return (
    <>
      <BasicDetailsTile
        field={field}
        value={drinkingHabit}
        onPress={onPressTile}
      />
      <BottomSheet ref={bottomSheetRef} name="drinkingSheet">
        <MoreSectionSheet
          field={field}
          initialData={drinkingHabit}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet>
      <BottomMenuSheet ref={menuSheetRef}>
        <SectionUpdateSheet
          field={field}
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomMenuSheet>
    </>
  );
};

export default DrinkingField;
