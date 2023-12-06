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
const field = 'Dating Intention';
const DatingIntentionField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const { data: datingIntentions = '' } = useUserDetailsQuery({
    select: (data) => data.datingIntentions,
  });
  const hasData = datingIntentions ? datingIntentions.length > 0 : false;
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
    editTileAnalyticsFn(field, hasData);
  };
  const onSave = (label: string) => {
    mutateAsync({ datingIntentions: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
    saveButtonAnalyticsFn(field, label);
  };
  const deleteCTA = () => {
    onSave('');
    deleteButtonAnalyticsFn(field);
    updateButtonAnalyticsFn(field);
  };
  return (
    <>
      <BasicDetailsTile
        field={field}
        value={datingIntentions}
        onPress={onPressTile}
      />
      <BottomSheet ref={bottomSheetRef} name="drinkingSheet">
        <MoreSectionSheet
          field="DatingIntention"
          initialData={datingIntentions}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet>
      <BottomMenuSheet ref={menuSheetRef}>
        <SectionUpdateSheet
          field="DatingIntention"
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomMenuSheet>
    </>
  );
};

export default DatingIntentionField;
