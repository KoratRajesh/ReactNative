import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { FlowName } from '@api/v1/auth/types';
import MoreSectionSheet from '../../MoreSectionSheet';
import { Props } from './types';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';

const field = 'Smoking';
const SmokingField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: smokingHabit = '' } = useUserDetailsQuery({
    select: (data) => data.smokingHabit,
  });
  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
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
    editTileAnalyticsFn('Smoking', hasData, flowName ?? '');
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };
  const deleteCTA = () => {
    deleteButtonAnalyticsFn('Smoking', flowName ?? '');
    onSaveHabit('');
  };

  const onPressTile = () => {
    updateButtonAnalyticsFn('Smoking', flowName ?? '');
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveHabit = (label: string) => {
    saveButtonAnalyticsFn('Smoking', label, flowName ?? '');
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
