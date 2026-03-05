import {
  BottomModal,
  BottomModalRef,
  // BottomSheet,
  // BottomSheetRef,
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
// import MoreSectionSheet from '../../MoreSectionSheet';
import { Props } from './types';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Drinking';
const DrinkingField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  // const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: drinkingHabit = '' } = useUserDetailsQuery({
    select: (data) => data.drinkingHabit,
  });

  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
  });
  const hasData = drinkingHabit ? drinkingHabit.length > 0 : false;
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      // bottomSheetRef.current?.dismiss();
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
    editTileAnalyticsFn(field, hasData, flowName ?? '');
    menuSheetRef.current?.present();
  };

  const openBottomSheet = () => {
    updateButtonAnalyticsFn(field, flowName ?? '');
    menuSheetRef.current?.dismiss();
    // bottomSheetRef.current?.present();
    navigation.navigate('ProfileCompletion', { field: 'drinking' });
  };
  const deleteCTA = () => {
    deleteButtonAnalyticsFn(field, flowName ?? '');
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
    saveButtonAnalyticsFn(field, label, flowName ?? '');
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
      {/* <BottomSheet ref={bottomSheetRef} name="drinkingSheet">
        <MoreSectionSheet
          field={field}
          initialData={drinkingHabit}
          isLoading={isLoading}
          onPress={onSaveHabit}
        />
      </BottomSheet> */}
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
