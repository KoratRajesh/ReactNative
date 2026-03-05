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
// import { HeightSheet } from './components';
import { Props } from './types';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { centimetersToFeetAndInches } from '../../../utils';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Height';
const HeightField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  // const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: height = '' } = useUserDetailsQuery({
    select: (data) => data.height,
  });
  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
  });
  const hasData = height ? height.length > 0 : false;

  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      // bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openMenuSheet = () => {
    editTileAnalyticsFn(field, hasData, flowName ?? '');
    menuSheetRef.current?.present();
  };
  const deleteCTA = () => {
    deleteButtonAnalyticsFn(field, flowName ?? '');
    onSaveHeight(0);
  };

  const openBottomSheet = () => {
    updateButtonAnalyticsFn(field, flowName ?? '');
    menuSheetRef.current?.dismiss();
    navigation.navigate('ProfileCompletion', { field: 'height' });
    // bottomSheetRef.current?.present();
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveHeight = (label: number) => {
    saveButtonAnalyticsFn(field, label.toString(), flowName ?? '');
    const heightStr = centimetersToFeetAndInches(label);
    mutateAsync({ height: heightStr });
    if (!label) {
      menuSheetRef.current?.dismiss();
    }
  };
  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));

  return (
    <>
      <BasicDetailsTile field={field} value={height} onPress={onPressTile} />
      {/* <BottomSheet ref={bottomSheetRef} name="heightSheet">
        <HeightSheet isLoading={isLoading} onSave={onSaveHeight} />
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

export default forwardRef<FieldRef, Props>(HeightField);
