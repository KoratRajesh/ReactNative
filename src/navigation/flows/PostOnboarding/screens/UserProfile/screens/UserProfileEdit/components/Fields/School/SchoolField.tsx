import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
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

const SchoolField = forwardRef<FieldRef>((_, ref) => {
  const { data: school = '' } = useUserDetailsQuery({
    select: (userData) => userData.school ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = school.length > 0;

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save school. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateSchool = (newSchool: string) => {
    mutate({ school: newSchool });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileCollege,
      eventName: 'Save Button',
      properties: { school: newSchool },
    });
  };

  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const openMenuSheet = () => {
    menuSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit College Button',
    });
  };

  const closeMenuAndDeleteSchool = () => {
    menuSheetRef.current?.dismiss();
    mutate({ school: '' });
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

  return (
    <>
      {/* <Show when={hasData}>
        <View style={styles.wrapper}>
          <EditableLabelText
            label="I go to school at"
            value={school}
            onEdit={openMenuSheet}
          />
        </View>
      </Show> */}
      <BasicDetailsTile
        field="College"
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
        <BottomSheetContent initialValue={school} onSave={updateSchool} />
      </BottomSheet>

      <BottomMenuSheet ref={menuSheetRef}>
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
      </BottomMenuSheet>
    </>
  );
});

export default SchoolField;
