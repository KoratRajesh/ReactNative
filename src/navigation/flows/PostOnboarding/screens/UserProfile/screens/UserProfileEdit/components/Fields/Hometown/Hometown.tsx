import {
  BottomModal,
  BottomModalRef,
  // BottomSheet,
  // BottomSheetRef,
} from '@components';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useFieldsAnalytics } from '../utils';
import { forwardRef, useImperativeHandle, useRef } from 'react';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
// import { HometownSheet } from './components';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Hometown';

const HometownField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  // const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const queryClient = useQueryClient();
  const { logEditTile, logSaveButton, logDeleteButton, logUpdateButton } =
    useFieldsAnalytics();
  const { data: userData } = useUserDetailsQuery();
  const hometown = userData?.hometown ?? '';

  const hasData = hometown ? hometown.length > 0 : false;
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      // bottomSheetRef.current?.dismiss();
      if (hometown.length) onSave();
      updateQueryData();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save hometown. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const updateQueryData = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isHometownChange: true,
        };
      }
    );
  };

  useImperativeHandle(ref, () => ({ onAddField: onPressTile }));

  const openBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    // bottomSheetRef.current?.present();
    navigation.navigate('ProfileCompletion', { field: 'hometown' });
  };

  const onPressTile = () => {
    logUpdateButton(field);
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveHomeTown = (label: string) => {
    logSaveButton(field, label);
    mutateAsync({ hometown: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };
  const openMenuSheet = () => {
    logEditTile(field, hasData);
    menuSheetRef.current?.present();
  };
  const deleteCTA = () => {
    logDeleteButton(field);
    onSaveHomeTown('');
  };

  return (
    <>
      <BasicDetailsTile field={field} value={hometown} onPress={onPressTile} />
      {/* <BottomSheet
        ref={bottomSheetRef}
        name="HometownSheet"
        snapPoints={['90%']}
      >
        <HometownSheet hometown={hometown} onPress={onSaveHomeTown} />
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

export default forwardRef<FieldRef, Props>(HometownField);
