import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import Toast from 'react-native-toast-message';

import { BottomModalRef, BottomSheet, BottomSheetRef } from '@components';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import DatingIntentionSheet from '../../DatingIntentionSheet';
import { DatingIntentionFieldRef, DatingGoalsFlowType } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
const field = 'Dating goal';
const DatingIntentionField = (props, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const queryClient = useQueryClient();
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
    setScreenFowType(type);
    AnalyticsManager.logEvent({
      eventType: EventEnum.DatingGoals,
      eventName: 'Dating Goals Bottom Sheet',
      properties: {
        flow: type,
      },
    });
    bottomSheetRef.current?.present();
  };

  const onSave = (label: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DatingGoals,
      eventName: 'Save Button',
      properties: {
        option: label,
        flow: screenFowType,
      },
    });
    mutateAsync({ datingIntentions: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
    updateQueryData();
  };

  const updateQueryData = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isDatingIntentionsChange: true,
        };
      }
    );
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
