import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { HometownSheet } from './components';
import { FieldRef } from '../types';
import { Props } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import SectionUpdateSheet from '../../SectionUpdateSheet';

const field = 'Hometown';

const HometownField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const queryClient = useQueryClient();
  const { data: hometown = '' } = useUserDetailsQuery({
    select: (data) => data.hometown,
  });
  const hasData = hometown ? hometown.length > 0 : false;
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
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
    bottomSheetRef.current?.present();
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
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
    menuSheetRef.current?.present();
  };
  const deleteCTA = () => {
    onSaveHomeTown('');
  };

  return (
    <>
      <BasicDetailsTile field={field} value={hometown} onPress={onPressTile} />
      <BottomSheet
        ref={bottomSheetRef}
        name="HometownSheet"
        snapPoints={['90%']}
      >
        <HometownSheet hometown={hometown} onPress={onSaveHomeTown} />
      </BottomSheet>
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
