import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';

const ReligionField = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: religiousBelief } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1:
          'Failed to save religious belief preferences. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  const onSave = (label: string) => {
    mutateAsync({ religiousBelief: label });
  };
  return (
    <>
      <BasicDetailsTile
        field={'Religion'}
        value={religiousBelief}
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="religionSheet">
        <MoreSectionSheet
          field="Religion"
          initialData={religiousBelief}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet>
    </>
  );
};

export default ReligionField;
