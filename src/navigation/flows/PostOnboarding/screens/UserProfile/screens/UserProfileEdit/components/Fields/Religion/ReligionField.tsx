import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import {
  SchmoozedYouFilterFieldFlags,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import {
  deleteButtonAnalyticsFn,
  editTileAnalyticsFn,
  saveButtonAnalyticsFn,
  updateButtonAnalyticsFn,
} from '../utils';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { FlowName } from '@api/v1/auth/types';
import MoreSectionSheet from '../../MoreSectionSheet';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@providers';

const field = 'Religious beliefs';
const ReligionField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const queryClient = useQueryClient();
  const { data: religiousBelief = '' } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const { data: flowName } = useUserDetailsQuery({
    select: (data) => data.flowName ?? FlowName.DEFAULT.toString(),
  });
  const hasData = religiousBelief ? religiousBelief.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
      updateQueryData();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const updateQueryData = () => {
    queryClient.setQueryData<SchmoozedYouFilterFieldFlags>(
      QueryKeyGenerator.SchmoozedYouFilterField(),
      (prev: SchmoozedYouFilterFieldFlags) => {
        return {
          ...prev,
          isReligiousBeliefChange: true,
        };
      }
    );
  };

  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };

  const openBottomSheet = () => {
    editTileAnalyticsFn('Religious Beliefs', hasData, flowName ?? '');
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };

  const { data: profileCreatedAt } = useUserDetailsQuery({
    select: (data) => data.profileCreatedAt,
  });
  const { data: prev_belief } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const user_type = useMemo(() => {
    if (!profileCreatedAt) return 'new';
    const createdTimestamp = Date.parse(profileCreatedAt);
    if (isNaN(createdTimestamp)) return 'new';
    const isCreatedBeforeDec5 = createdTimestamp < Date.UTC(2025, 11, 5);
    return isCreatedBeforeDec5 ? 'old' : 'new';
  }, [profileCreatedAt]);

  const onPressTile = () => {
    updateButtonAnalyticsFn('Religious Beliefs', flowName ?? '');
    if (hasData) {
      openMenuSheet();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfileMore,
        eventName: 'Add Religious Beliefs',
        properties: {
          user_type,
          prev_belief,
        },
      });
      openBottomSheet();
    }
  };
  const onSaveBelief = (label: string) => {
    saveButtonAnalyticsFn('Religious Beliefs', label, flowName ?? '');
    mutateAsync({ religiousBelief: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };
  const deleteCTA = () => {
    deleteButtonAnalyticsFn('Religious Beliefs', flowName ?? '');
    onSaveBelief('');
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));
  const showUpdated = !religiousBelief?.length;

  return (
    <>
      <BasicDetailsTile
        field={field}
        showUpdated={showUpdated}
        value={religiousBelief}
        onPress={onPressTile}
      />
      <BottomSheet ref={bottomSheetRef} name="religionSheet">
        <MoreSectionSheet
          field="Religion"
          initialData={religiousBelief}
          isLoading={isLoading}
          onPress={onSaveBelief}
        />
      </BottomSheet>
      <BottomModal ref={menuSheetRef}>
        <SectionUpdateSheet
          field="Religion"
          removeCTA={deleteCTA}
          updateCTA={openBottomSheet}
        />
      </BottomModal>
    </>
  );
};

export default forwardRef<FieldRef, Props>(ReligionField);
