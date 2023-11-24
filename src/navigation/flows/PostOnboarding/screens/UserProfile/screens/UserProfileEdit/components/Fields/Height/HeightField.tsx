import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
import { HeightSheet } from './components';
import { centimetersToFeetAndInches } from '../../../utils';

const HeightField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: height } = useUserDetailsQuery({
    select: (data) => data.height,
  });
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  const onSave = (label: number) => {
    mutateAsync({ height: centimetersToFeetAndInches(label) });
  };
  return (
    <>
      <BasicDetailsTile
        field={'Height'}
        value={height}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="heightSheet">
        <HeightSheet isLoading={isLoading} onSave={onSave} />
      </BottomSheet>
    </>
  );
};

export default HeightField;
