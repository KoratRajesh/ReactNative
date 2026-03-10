import { BottomModal, BottomModalRef } from '@components';
import { useFieldsAnalytics } from '../utils';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { Props } from './types';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Smoking';
const SmokingField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { logEditTile, logDeleteButton, logUpdateButton, logAddTile } =
    useFieldsAnalytics();
  const { data: userData } = useUserDetailsQuery();
  const smokingHabit = userData?.smokingHabit ?? '';

  const hasData = smokingHabit ? smokingHabit.length > 0 : false;
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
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
  };
  const deleteCTA = () => {
    logDeleteButton('Smoking');
    onSaveHabit('');
  };

  const onPressTile = () => {
    if (hasData) {
      logUpdateButton('Smoking');
      openMenuSheet();
    } else {
      logAddTile('Smoking');
      navigation.navigate('ProfileCompletion', { field: 'smoking' });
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
