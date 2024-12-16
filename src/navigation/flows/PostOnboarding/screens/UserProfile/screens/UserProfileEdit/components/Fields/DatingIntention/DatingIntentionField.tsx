import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import Toast from 'react-native-toast-message';

import { BottomModalRef, BottomSheet, BottomSheetRef } from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import DatingIntentionSheet from '../../DatingIntentionSheet';
import { DatingIntentionFieldRef, DatingIntentionFlowType } from './types';

const field = 'Dating goal';
const DatingIntentionField = (props, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const [isForUpfate, setIsForUpfate] = useState(false);

  const { data: datingIntentions } = useUserDetailsQuery({
    select: (data) => data.datingIntentions,
  });

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => bottomSheetRef.current?.dismiss(),
    onError: () => {
      Toast.show({
        text1: 'Failed to save dating goal. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const onPressTile = (type: DatingIntentionFlowType) => {
    if (
      type === DatingIntentionFlowType.update ||
      (type === DatingIntentionFlowType.notification && datingIntentions)
    ) {
      setIsForUpfate(true);
    } else {
      setIsForUpfate(false);
    }
    bottomSheetRef.current?.present();
  };

  const onSave = (label: string) => {
    mutateAsync({ datingIntentions: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };

  useImperativeHandle(ref, () => ({ openSelectionSheet: onPressTile }));

  return (
    <>
      <BasicDetailsTile
        field={field}
        value={datingIntentions}
        onPress={() => onPressTile(DatingIntentionFlowType.normal)}
      />
      <BottomSheet ref={bottomSheetRef} name="datingIntentions">
        <DatingIntentionSheet
          initialData={datingIntentions}
          isForUpfate={isForUpfate}
          isLoading={isLoading}
          onPress={onSave}
        />
      </BottomSheet>
    </>
  );
};

export default forwardRef<DatingIntentionFieldRef>(DatingIntentionField);
