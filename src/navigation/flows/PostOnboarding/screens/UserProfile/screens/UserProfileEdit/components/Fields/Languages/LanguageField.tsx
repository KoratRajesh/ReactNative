import { BottomSheet, BottomSheetRef } from '@components';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { saveButtonAnalyticsFn, updateButtonAnalyticsFn } from '../utils';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { FlowName } from '@api/v1/auth/types';
import { LanguageSheet } from './components';
import Toast from 'react-native-toast-message';

const field = 'Languages I know';
const LanguageField = (props, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data } = useUserDetailsQuery();
  const languages = data?.languages ?? [];
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1: 'Failed to save languages. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
  });

  const onPressTile = () => {
    updateButtonAnalyticsFn('Languages', flowName ?? '');
    bottomSheetRef.current?.present();
  };

  const onSave = (languages: string[]) => {
    saveButtonAnalyticsFn('Languages', languages.join(', '), flowName ?? '');
    mutateAsync({ languages });
  };

  useImperativeHandle(ref, () => ({ onAddField: onPressTile }));
  return (
    <>
      <BasicDetailsTile
        field={field}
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
    </>
  );
};

export default forwardRef<FieldRef>(LanguageField);
