import {
  BaseButton,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import { Keyboard, Pressable, View } from 'react-native';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { BasicDetailsTile } from '../../BasicDetailsTile';
import type { BottomSheetContentProps } from './types';
import type { FieldRef } from '../types';
import TextArea from '../../TextArea';
import { colors } from '@foundation';
import styles from './styles';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useToast } from '@providers';

const WorkField = forwardRef<FieldRef>((props, ref) => {
  const { data: workplace = '' } = useUserDetailsQuery({
    select: (userData) => userData.work ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = workplace.length > 0;

  const showToast = useToast();
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save work. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateWork = async (newWorkplace: string) => {
    await mutateAsync({ work: newWorkplace });
    // Keyboard.dismiss();
    onClose();
  };

  const menuSheetRef = useRef<BottomModalRef>(null);
  const openMenuSheet = () => {
    menuSheetRef.current?.present();
  };

  const closeMenuAndDeleteWork = async () => {
    await mutateAsync({ work: '' });

    menuSheetRef.current?.dismiss();
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const closeMenuAndOpenBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
  };

  const onclickEdit = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      bottomSheetRef.current?.present();
    }
  };

  useImperativeHandle(ref, () => ({
    onAddField: () => bottomSheetRef.current?.present(),
  }));

  const onClose = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      bottomSheetRef.current?.dismiss();
    }, 0);
  };

  return (
    <View collapsable={false}>
      <BasicDetailsTile field="Work" value={workplace} onPress={onclickEdit} />
      <BottomSheet ref={bottomSheetRef} name="workSheet">
        <BottomSheetContent
          initialValue={workplace}
          isLoading={isLoading}
          onClose={onClose}
          onSave={updateWork}
        />
      </BottomSheet>

      <BottomModal ref={menuSheetRef}>
        <View style={styles.menu}>
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndOpenBottomSheet}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              Update your work
            </StyledText>
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.menuOption} onPress={closeMenuAndDeleteWork}>
            <StyledText style={styles.deleteOptionText} variant="b1-m">
              Remove this section
            </StyledText>
          </Pressable>
        </View>
      </BottomModal>
    </View>
  );
});

const BottomSheetContent = ({
  initialValue,
  isLoading,
  onSave,
}: BottomSheetContentProps) => {
  const [workplace, setWorkplace] = useState<string>(initialValue ?? '');
  const isWorkplaceEmpty = workplace.length === 0;
  const saveWorkplaceAndCloseSheet = () => {
    // onClose();
    onSave(workplace);
  };

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  return (
    <View style={styles.bottomSheet}>
      <View style={styles.bottomSheetContent}>
        <StyledText style={{ alignSelf: 'flex-start' }} variant="h4">
          {initialValue?.length === 0 ? 'Add your work' : 'Update your work'}
        </StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextArea
            autoFocus
            isSingleLine
            blurOnSubmit={false}
            defaultValue={initialValue}
            label="I work at"
            maxLength={60}
            placeholder="Data science at Microsoft"
            placeholderTextColor={colors.typography.tDisabled}
            onBlur={blurHandler}
            onChangeText={setWorkplace}
            onFocus={focusHandler}
          />
        </View>
      </View>

      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isWorkplaceEmpty || isLoading}
          isLoading={isLoading}
          label="Save"
          size="sm"
          onPress={saveWorkplaceAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default WorkField;
