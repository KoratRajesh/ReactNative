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
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';

const field = 'Zodiac sign';
type Props = {
  onSave: () => void;
};

const ZodiacSignField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: zodiacSign = '' } = useUserDetailsQuery({
    select: (data) => data.sunsign,
  });
  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
  });
  const hasData = zodiacSign ? zodiacSign.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save zodiac sign. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };

  const openBottomSheet = () => {
    editTileAnalyticsFn('Zodiac sign', hasData, flowName ?? '');
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };
  const deleteCTA = () => {
    deleteButtonAnalyticsFn('Zodiac sign', flowName ?? '');
    onSaveZodiacSign('');
  };

  const onPressTile = () => {
    updateButtonAnalyticsFn('Zodiac sign', flowName ?? '');
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveZodiacSign = (label: string) => {
    saveButtonAnalyticsFn('Zodiac sign', label, flowName ?? '');
    mutateAsync({ sunsign: label });
    if (label === '') {
      menuSheetRef.current?.dismiss();
    }
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));

  return (
    <>
      <BasicDetailsTile
        field={field}
        value={zodiacSign}
        onPress={onPressTile}
      />
      <BottomSheet ref={bottomSheetRef} name="zodiacSignSheet">
        <MoreSectionSheet
          field="ZodiacSign"
          initialData={zodiacSign}
          isLoading={isLoading}
          onPress={onSaveZodiacSign}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <SectionUpdateSheet
          field="ZodiacSign"
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomModal>
    </>
  );
};

export default forwardRef<FieldRef, Props>(ZodiacSignField);
