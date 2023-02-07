import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import { Divider, Show, Stack, StyledText } from '@components';
import BottomSheetContent from './BottomSheetContent';
import BottomSheet from '../../BottomSheet';
import EditableLabelText from '../../EditableLabelText';
import MenuSheet from '../../MenuSheet';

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

  const closeMenuAndDeleteSchool = () => {
    menuSheetRef.current?.dismiss();
    mutate({ school: '' });
  };

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const closeMenuAndOpenBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };

  const menuSheetRef = useRef<BottomSheetModal>(null);
  const openMenuSheet = () => {
    menuSheetRef.current?.present();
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

      <MenuSheet ref={menuSheetRef}>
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
      </MenuSheet>
    </>
  );
});

export default SchoolField;
