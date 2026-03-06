// import { BottomSheet, BottomSheetRef } from '@components';
// import { forwardRef, useImperativeHandle, useRef } from 'react';
// import { saveButtonAnalyticsFn, updateButtonAnalyticsFn } from '../utils';
// import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { forwardRef, useImperativeHandle } from 'react';
import { useFieldsAnalytics } from '../utils';
import { useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';

// import { LanguageSheet } from './components';
// import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Languages I know';
const LanguageField = (props, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  // const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { logUpdateButton } = useFieldsAnalytics();
  const { data } = useUserDetailsQuery();
  const languages = data?.languages ?? [];
  // const { mutateAsync, isLoading } = useUserDetailsMutation({
  //   onSuccess: () => {
  //     bottomSheetRef.current?.dismiss();
  //   },
  //   onError: () => {
  //     Toast.show({
  //       text1: 'Failed to save languages. Please try again later.',
  //       type: 'warningToast',
  //     });
  //   },
  // });

  const onPressTile = () => {
    logUpdateButton('Languages');
    // bottomSheetRef.current?.present();
    navigation.navigate('ProfileCompletion', { field: 'languages' });
  };

  // const onSave = (languages: string[]) => {
  //   saveButtonAnalyticsFn('Languages', languages.join(', '), flowName ?? '');
  //   mutateAsync({ languages });
  // };

  useImperativeHandle(ref, () => ({ onAddField: onPressTile }));
  return (
    <>
      <BasicDetailsTile
        field={field}
        value={languages.join(', ')}
        onPress={onPressTile}
      />
      {/* <BottomSheet
        ref={bottomSheetRef}
        name="languageSheet"
        snapPoints={['90%']}
      >
        <LanguageSheet
          initialData={languages}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet> */}
    </>
  );
};

export default forwardRef<FieldRef>(LanguageField);
