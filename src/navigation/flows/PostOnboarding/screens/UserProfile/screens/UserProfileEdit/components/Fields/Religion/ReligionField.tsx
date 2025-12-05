import { forwardRef, useImperativeHandle, useRef } from 'react';
import Toast from 'react-native-toast-message';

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

import { BasicDetailsTile } from '../../BasicDetailsTile';
import MoreSectionSheet from '../../MoreSectionSheet';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import { FieldRef } from '../types';
import { Props } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const field = 'Religious beliefs';
const ReligionField = ({ onSave }, ref) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const queryClient = useQueryClient();
  const { data: religiousBelief = '' } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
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
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };

  const onPressTile = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      openBottomSheet();
    }
  };
  const onSaveBelief = (label: string) => {
    mutateAsync({ religiousBelief: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };
  const deleteCTA = () => {
    onSaveBelief('');
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));

  const showUpdated = religiousBelief.length < 1;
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
