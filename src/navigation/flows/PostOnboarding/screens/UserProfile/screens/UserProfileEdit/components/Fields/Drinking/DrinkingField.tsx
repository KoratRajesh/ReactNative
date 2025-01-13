import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import { FieldRef } from '../types';
import { Props } from './types';

const field = 'Drinking';
const DrinkingField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: drinkingHabit = '' } = useUserDetailsQuery({
    select: (data) => data.drinkingHabit,
  });
  const hasData = drinkingHabit ? drinkingHabit.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
    },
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
  const deleteCTA = () => {
    onSaveHabit('');
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveHabit = (label: string) => {
    mutateAsync({ drinkingHabit: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };
  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));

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
          onPress={onSaveHabit}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <SectionUpdateSheet
          field={field}
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomModal>
    </>
  );
};

export default forwardRef<FieldRef, Props>(DrinkingField);
