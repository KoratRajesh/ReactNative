import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';
import { BottomSheet, BottomSheetRef } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { LanguageSheet } from './components';

const field = 'Languages I know';
import { FieldRef } from '../types';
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

  const onPressTile = () => {
    bottomSheetRef.current?.present();
  };

  const onSave = (languages: string[]) => {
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
