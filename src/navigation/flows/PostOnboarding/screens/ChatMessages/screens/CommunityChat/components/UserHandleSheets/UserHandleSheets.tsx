import { BottomSheet, BottomSheetRef } from '@components';
import { forwardRef, useImperativeHandle, useRef } from 'react';

import { EditHandleRef } from './types';
import UserEditHandleSheet from '../UserEditHandleSheet';
import UserHandleInfoSheet from '../UserHandleInfoSheet';

const UserHandleSheets = forwardRef<EditHandleRef>((_, ref) => {
  const handleInfoRef = useRef<BottomSheetRef>(null);
  const editHandleRef = useRef<BottomSheetRef>(null);

  const dismissEditHandleSheet = () => {
    editHandleRef.current?.dismiss();
  };

  const presentEditHandleSheet = () => {
    editHandleRef.current?.present();
  };

  const presentHandleInfoSheet = () => {
    handleInfoRef.current?.present();
  };

  useImperativeHandle(
    ref,
    () => ({
      presentHandleInfoSheet,
      presentEditHandleSheet,
    }),
    []
  );

  return (
    <>
      <BottomSheet ref={editHandleRef}>
        <UserEditHandleSheet closeSheet={dismissEditHandleSheet} />
      </BottomSheet>
      <BottomSheet ref={handleInfoRef}>
        <UserHandleInfoSheet onPressEdit={presentEditHandleSheet} />
      </BottomSheet>
    </>
  );
});

export default UserHandleSheets;
