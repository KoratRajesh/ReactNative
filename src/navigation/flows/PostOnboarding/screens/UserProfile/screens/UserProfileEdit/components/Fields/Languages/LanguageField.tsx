import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import { LanguageSheet } from './components';

import { FieldRef } from '../types';
const field = 'Languages';
const LanguageField = (props, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { data } = useUserDetailsQuery();
  const languages = data?.languages ?? [];

  const hasData = languages ? languages.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1: 'Failed to save languages. Please try again later.',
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
  };
  const onSave = (languages: string[]) => {
    mutateAsync({ languages });
    if (languages.length == 0) {
      menuSheetRef.current?.dismiss();
    }
  };
  const deleteCTA = () => {
    onSave([]);
  };
  useImperativeHandle(ref, () => ({ onAddField: onPressTile }));
  return (
    <>
      <BasicDetailsTile
        field={'Languages I know'}
        value={languages.join(', ')}
        onPress={onPressTile}
      />
      <BottomSheet
        ref={bottomSheetRef}
        name="languageSheet"
        snapPoints={['90%']}
      >
        <LanguageSheet
          initialData={languages}
          isLoading={isLoading}
          onPress={onSave}
        />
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

export default forwardRef<FieldRef>(LanguageField);
