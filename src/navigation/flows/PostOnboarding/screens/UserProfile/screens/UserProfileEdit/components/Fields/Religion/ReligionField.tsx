import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
} from '@components';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useFieldsAnalytics } from '../utils';

import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';

import MoreSectionSheet from '../../MoreSectionSheet';
import { Props } from './types';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import Toast from 'react-native-toast-message';
import { EditProfileNavigationProp } from '../../../types';
import { useNavigation } from '@react-navigation/native';

const field = 'Religious beliefs';
const ReligionField = ({ onSave }, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomModalRef>(null);
  const { logEditTile, logSaveButton, logDeleteButton, logUpdateButton } =
    useFieldsAnalytics();
  const { data: userData } = useUserDetailsQuery();
  const religiousBelief = userData?.religiousBelief ?? '';

  const hasData = religiousBelief ? religiousBelief.length > 0 : false;
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      bottomSheetRef.current?.dismiss();
      if (hasData) onSave();
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });

  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };

  const openBottomSheet = () => {
    logEditTile('Religious Beliefs', hasData);
    menuSheetRef.current?.dismiss();
    // bottomSheetRef.current?.present();
    setTimeout(() => {
      navigation.navigate('ProfileCompletion', { field: 'religiousBeliefs' });
    }, 100);
  };

  const profileCreatedAt = userData?.profileCreatedAt;
  const prev_belief = userData?.religiousBelief;

  const user_type = useMemo(() => {
    if (!profileCreatedAt) return 'new';
    const createdTimestamp = Date.parse(profileCreatedAt);
    if (isNaN(createdTimestamp)) return 'new';
    const isCreatedBeforeDec5 = createdTimestamp < Date.UTC(2025, 11, 5);
    return isCreatedBeforeDec5 ? 'old' : 'new';
  }, [profileCreatedAt]);

  const onPressTile = () => {
    logUpdateButton('Religious Beliefs');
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
    logSaveButton('Religious Beliefs', label);
    mutateAsync({ religiousBelief: label });
    if (label == '') {
      menuSheetRef.current?.dismiss();
    }
  };
  const deleteCTA = () => {
    logDeleteButton('Religious Beliefs');
    onSaveBelief('');
  };

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheet }));
  // const showUpdated = !religiousBelief?.length;

  return (
    <>
      <BasicDetailsTile
        field={field}
        // showUpdated={showUpdated}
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
