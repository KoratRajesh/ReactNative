import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import { LanguageSheet } from './components';
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';
import { FieldRef } from '../types';
const field = 'Languages';
const LanguageField = (props, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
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
    updateButtonAnalyticsFn(field);
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
    editTileAnalyticsFn(field, hasData);
  };
  const onSave = (languages: string[]) => {
    mutateAsync({ languages });
    if (languages.length == 0) {
      menuSheetRef.current?.dismiss();
    }
    saveButtonAnalyticsFn(field, languages.join(', '));
  };
  const deleteCTA = () => {
    onSave([]);
    deleteButtonAnalyticsFn(field);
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
      <BottomMenuSheet ref={menuSheetRef}>
        <SectionUpdateSheet
          field={field}
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomMenuSheet>
    </>
  );
};

export default forwardRef<FieldRef>(LanguageField);
