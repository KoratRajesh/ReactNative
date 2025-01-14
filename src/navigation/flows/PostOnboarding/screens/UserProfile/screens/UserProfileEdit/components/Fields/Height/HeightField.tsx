import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { HeightSheet } from './components';
import { centimetersToFeetAndInches } from '../../../utils';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import { FieldRef } from '../types';
import { Props } from './types';

const field = 'Height';
const HeightField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data: height = '' } = useUserDetailsQuery({
    select: (data) => data.height,
  });
  const hasData = height ? height.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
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
    menuSheetRef.current?.present();
  };
  const deleteCTA = () => {
    onSaveHeight(0);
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
  };
  const onSaveHeight = (label: number) => {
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
      <BottomSheet ref={bottomSheetRef} name="heightSheet">
        <HeightSheet isLoading={isLoading} onSave={onSaveHeight} />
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

export default forwardRef<FieldRef, Props>(HeightField);
