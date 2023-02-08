import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
  Divider,
  Show,
  Stack,
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';
import EditableLabelText from '../../EditableLabelText';

import { useUserDetailsMutation, useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { FieldRef } from '../types';

const SchoolField = forwardRef<FieldRef>((_, ref) => {
  const { data: school = '' } = useUserDetailsPartialQuery({
    select: (userData) => userData.school ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = school.length > 0;

  // TODO: Show snackbar on mutation failure.
  const { mutate } = useUserDetailsMutation();
  const updateSchool = (newSchool: string) => {
    mutate({ school: newSchool });
  };

  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };

  const closeMenuAndDeleteSchool = () => {
    menuSheetRef.current?.dismiss();
    mutate({ school: '' });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const closeMenuAndOpenBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => bottomSheetRef.current?.present(),
  }));

  return (
    <>
      <Show when={hasData}>
        <Stack gap={dimensions[7]} style={styles.wrapper}>
          <Divider />
          <EditableLabelText
            label="I go to school at"
            value={school}
            onEdit={openMenuSheet}
          />
        </Stack>
      </Show>

      <BottomSheet ref={bottomSheetRef} name="schoolSheet">
        <BottomSheetContent onSave={updateSchool} />
      </BottomSheet>

      <BottomMenuSheet ref={menuSheetRef}>
        <View style={styles.menu}>
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndOpenBottomSheet}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              Change school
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
