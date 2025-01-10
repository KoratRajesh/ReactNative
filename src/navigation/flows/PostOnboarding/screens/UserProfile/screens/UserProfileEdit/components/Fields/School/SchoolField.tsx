import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { BottomSheet, BottomSheetRef } from '@components';
import BottomSheetContent from './BottomSheetContent';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import type { FieldRef } from '../types';
import { BasicDetailsTile } from '../../BasicDetailsTile';

import { Props } from './types';
import Toast from 'react-native-toast-message';
import { Keyboard } from 'react-native';

const SchoolField = forwardRef<FieldRef, Props>(
  ({ isUnderAge, onSave }, ref) => {
    const { data: school = '' } = useUserDetailsQuery({
      select: (userData) => userData.school ?? '',
      notifyOnChangeProps: ['data'],
    });
    const [isForUpdate, setIsForUpdate] = useState(false);

    const { mutateAsync, isLoading } = useUserDetailsMutation({
      onError: () => {
        Toast.show({
          text1: 'Failed to save school. Please try again later.',
          type: 'warningToast',
        });
      },
      onSuccess: () => {
        if (school.length) onSave();
      },
    });
    const updateSchool = async (newSchool: string) => {
      await mutateAsync({ school: newSchool });

      onClose();
    };
    const bottomSheetRef = useRef<BottomSheetRef>(null);

    useImperativeHandle(ref, () => ({
      onAddField: () => {
        setIsForUpdate(!!school?.length);
        bottomSheetRef.current?.present();
      },
    }));
    const onClose = () => {
      Keyboard.dismiss();
      setTimeout(() => {
        bottomSheetRef.current?.dismiss();
      }, 200);
    };

    return (
      <>
        <BasicDetailsTile
          field={isUnderAge ? 'School' : 'College'}
          value={school}
          onPress={() => {
            setIsForUpdate(!!school?.length);
            bottomSheetRef.current?.present();
          }}
        />
        <BottomSheet ref={bottomSheetRef} name="schoolSheet">
          <BottomSheetContent
            initialValue={school}
            isForUpdate={isForUpdate}
            isLoading={isLoading}
            onClose={onClose}
            onSave={updateSchool}
          />
        </BottomSheet>
      </>
    );
  }
);

export default SchoolField;
