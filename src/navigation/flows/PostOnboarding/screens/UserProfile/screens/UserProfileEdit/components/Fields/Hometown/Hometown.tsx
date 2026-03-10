import { BottomModal, BottomModalRef } from '@components';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useFieldsAnalytics } from '../utils';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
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
  const menuSheetRef = useRef<BottomModalRef>(null);
  const queryClient = useQueryClient();
  const { logEditTile, logDeleteButton, logUpdateButton, logAddTile } =
    useFieldsAnalytics();
  const { data: userData } = useUserDetailsQuery();
  const hometown = userData?.hometown ?? '';

  const hasData = hometown ? hometown.length > 0 : false;
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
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
    navigation.navigate('ProfileCompletion', { field: 'hometown' });
  };

  const onPressTile = () => {
    if (hasData) {
      logUpdateButton('Hometown');
      openMenuSheet();
    } else {
      logAddTile('Hometown');
      openBottomSheet();
    }
  };
  const onSaveHomeTown = (label: string) => {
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
