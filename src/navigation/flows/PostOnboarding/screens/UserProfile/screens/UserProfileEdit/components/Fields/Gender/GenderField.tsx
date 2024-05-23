import { useRef } from 'react';

import { BottomSheet, BottomSheetRef } from '@components';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import type { Gender } from '@types';
import { BasicDetailsTile } from '../../BasicDetailsTile';

import MoreSectionSheet from '../../MoreSectionSheet';

const GenderField = () => {
  const { data: gender = '' } = useUserDetailsQuery({
    select: (userData) => userData.gender,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      showToast({
        label: 'Failed to save gender. Please try again later.',
        type: 'warning',
      });
    },
  });
  const changeGender = (newGender: Gender) => {
    mutateAsync({ gender: newGender });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openGenderBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <BasicDetailsTile
        field={'Gender'}
        value={gender}
        onPress={openGenderBottomSheet}
      />

      <BottomSheet ref={bottomSheetRef} name="genderSheet">
        <MoreSectionSheet
          field="Gender"
          initialData={gender}
          isLoading={isLoading}
          onPress={changeGender}
        />
      </BottomSheet>
    </>
  );
};

export default GenderField;
