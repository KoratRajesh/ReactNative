import { AnalyticsManager, EventEnum } from '@managers';
import { BottomModalRef, BottomSheet, BottomSheetRef } from '@components';
import { DatingGoalsFlowType, DatingIntentionFieldRef } from './types';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import DatingIntentionSheet from '../../DatingIntentionSheet';
import { QueryKeyGenerator } from '@utils';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@providers';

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

  const { data: userData } = useUserDetailsQuery();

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
        onboarding_mode: userData?.flowName,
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
        onboarding_mode: userData?.flowName,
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
