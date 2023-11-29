import { useRef } from 'react';
import Toast from 'react-native-toast-message';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { HeightSheet } from './components';
import { centimetersToFeetAndInches } from '../../../utils';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';
const field = 'Height';
const HeightField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const { data: height = '' } = useUserDetailsQuery({
    select: (data) => data.height,
  });
  const hasData = height ? height.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };
  const deleteCTA = () => {
    onSave(0);
    deleteButtonAnalyticsFn(field);
  };

  const openBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
    updateButtonAnalyticsFn(field);
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
    editTileAnalyticsFn(field, hasData);
  };
  const onSave = (label: number) => {
    const heightStr = centimetersToFeetAndInches(label);
    mutateAsync({ height: heightStr });
    if (!label) {
      menuSheetRef.current?.dismiss();
    }
    saveButtonAnalyticsFn(field, heightStr);
  };
  return (
    <>
      <BasicDetailsTile field={field} value={height} onPress={onPressTile} />
      <BottomSheet ref={bottomSheetRef} name="heightSheet">
        <HeightSheet isLoading={isLoading} onSave={onSave} />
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

export default HeightField;
