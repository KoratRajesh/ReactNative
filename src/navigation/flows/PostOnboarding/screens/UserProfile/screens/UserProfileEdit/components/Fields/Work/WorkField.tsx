import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import {
  BaseButton,
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';

import TextArea from '../../TextArea';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { BottomSheetContentProps } from './types';
import type { FieldRef } from '../types';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors } from '@foundation';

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

    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileWork,
      eventName: 'Remove Button',
    });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const closeMenuAndOpenBottomSheet = () => {
    menuSheetRef.current?.dismiss();
    bottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileWork,
      eventName: 'Update Button',
    });
  };

  const onclickEdit = () => {
    if (hasData) {
      openMenuSheet();
    } else {
      bottomSheetRef.current?.present();
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit Work Button',
    });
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
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileWork,
      eventName: 'Save Button',
      properties: { work: workplace },
    });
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
            placeholderTextColor={colors.mediumGray}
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
          variant="white"
          onPress={saveWorkplaceAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default WorkField;
