import {
  BottomModal,
  BottomModalRef,
  // BottomSheet,
  // BottomSheetRef,
} from '@components';
import { useFieldsAnalytics } from '../utils';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
// import MoreSectionSheet from '../../MoreSectionSheet';
import { Props } from './types';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Smoking';
const SmokingField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  // const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { logEditTile, logSaveButton, logDeleteButton, logUpdateButton } =
    useFieldsAnalytics();
  const { data: userData } = useUserDetailsQuery();
  const smokingHabit = userData?.smokingHabit ?? '';

  const hasData = smokingHabit ? smokingHabit.length > 0 : false;
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      // bottomSheetRef.current?.dismiss();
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
    logEditTile('Smoking', hasData);
    menuSheetRef.current?.dismiss();
    navigation.navigate('ProfileCompletion', { field: 'smoking' });
    // bottomSheetRef.current?.present();
  };
  const deleteCTA = () => {
    logDeleteButton('Smoking');
    onSaveHabit('');
  };

  const onPressTile = () => {
    logUpdateButton('Smoking');
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveHabit = (label: string) => {
    logSaveButton('Smoking', label);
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
      {/* <BottomSheet ref={bottomSheetRef} name="smokingSheet">
        <MoreSectionSheet
          field="Smoke"
          initialData={smokingHabit}
          isLoading={isLoading}
          onPress={onSaveHabit}
        />
      </BottomSheet> */}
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
