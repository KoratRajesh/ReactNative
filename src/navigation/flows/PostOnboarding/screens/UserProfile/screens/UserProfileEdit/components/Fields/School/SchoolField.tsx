import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { FieldRef } from '../types';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { AnalyticsManager, EventEnum } from '@managers';
import { Props } from './types';

const SchoolField = forwardRef<FieldRef, Props>(({ isUnderAge }, ref) => {
  const { data: school = '' } = useUserDetailsQuery({
    select: (userData) => userData.school ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = school.length > 0;

  const showToast = useToast();
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save school. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateSchool = async (newSchool: string) => {
    await mutateAsync({ school: newSchool });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileCollege,
      eventName: 'Save Button',
      properties: { school: newSchool },
    });
    onClose();
  };

  const menuSheetRef = useRef<BottomModalRef>(null);
  const openMenuSheet = () => {
    menuSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit College Button',
    });
  };

  const closeMenuAndDeleteSchool = () => {
    menuSheetRef.current?.dismiss();
    mutateAsync({ school: '' });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileCollege,
      eventName: 'Remove Button',
    });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const closeMenuAndOpenBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileCollege,
      eventName: 'Update Button',
    });
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => bottomSheetRef.current?.present(),
  }));
  const onClose = () => {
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
          if (hasData) {
            openMenuSheet();
          } else {
            bottomSheetRef.current?.present();
          }
        }}
      />
      <BottomSheet ref={bottomSheetRef} name="schoolSheet">
        <BottomSheetContent
          initialValue={school}
          isLoading={isLoading}
          onClose={onClose}
          onSave={updateSchool}
        />
      </BottomSheet>

      <BottomModal ref={menuSheetRef}>
        <View style={styles.menu}>
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndOpenBottomSheet}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              Change College
            </StyledText>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndDeleteSchool}
          >
            <StyledText style={styles.deleteOptionText} variant="b1-m">
              Remove this section
            </StyledText>
          </Pressable>
        </View>
      </BottomModal>
    </>
  );
});

export default SchoolField;
