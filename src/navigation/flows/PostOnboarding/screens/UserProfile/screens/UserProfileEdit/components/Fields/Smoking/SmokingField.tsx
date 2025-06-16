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

const field = 'Smoking';
const SmokingField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: smokingHabit = '' } = useUserDetailsQuery({
    select: (data) => data.smokingHabit,
  });
  const hasData = smokingHabit ? smokingHabit.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save smoking preferences. Please try again later.',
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
    mutateAsync({ smokingHabit: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));

  return (
    <>
      <BasicDetailsTile
        field={field}
        value={smokingHabit}
        onPress={onPressTile}
      />
      <BottomSheet ref={bottomSheetRef} name="smokingSheet">
        <MoreSectionSheet
          field="Smoke"
          initialData={smokingHabit}
          isLoading={isLoading}
          onPress={onSaveHabit}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <SectionUpdateSheet
          field="Smoke"
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomModal>
    </>
  );
};

export default forwardRef<FieldRef, Props>(SmokingField);
