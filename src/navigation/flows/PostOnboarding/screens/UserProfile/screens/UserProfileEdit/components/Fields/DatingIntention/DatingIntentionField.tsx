import { BottomModalRef, BottomSheet, BottomSheetRef } from '@components';
import { DatingGoalsFlowType, DatingIntentionFieldRef } from './types';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import DatingIntentionSheet from '../../DatingIntentionSheet';
import Toast from 'react-native-toast-message';
import { useFieldsAnalytics } from '../utils';

const field = 'Dating goal';
const DatingIntentionField = (props, ref) => {
  const { logEditTile, logAddTile, logSaveButton } = useFieldsAnalytics();
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const [screenFowType, setScreenFowType] = useState(
    DatingGoalsFlowType.normal
  );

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

  const onPressTile = (type: DatingGoalsFlowType) => {
    if (datingIntentions) {
      logEditTile('Dating Intention', true);
    } else {
      logAddTile('Dating Intention');
    }
    setScreenFowType(type);
    bottomSheetRef.current?.present();
  };

  const onSave = (label: string) => {
    logSaveButton('Dating Intention', label, datingIntentions ? 'edit' : 'add');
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
        onPress={() => onPressTile(DatingGoalsFlowType.normal)}
      />
      <BottomSheet ref={bottomSheetRef} name="datingIntentions">
        <DatingIntentionSheet
          initialData={datingIntentions}
          isLoading={isLoading}
          isForUpdate={
            screenFowType === DatingGoalsFlowType.update ||
            (screenFowType === DatingGoalsFlowType.notification &&
              datingIntentions)
              ? true
              : false
          }
          onPress={onSave}
        />
      </BottomSheet>
    </>
  );
};

export default forwardRef<DatingIntentionFieldRef>(DatingIntentionField);
