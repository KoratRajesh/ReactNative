import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  useBottomSheetInternal,
  useBottomSheetModal,
} from '@gorhom/bottom-sheet';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
  Button,
  Divider,
  OutlinedText,
  Show,
  Stack,
  StyledText,
} from '@components';
import EditableLabelText from '../../EditableLabelText';
import TextArea from '../../TextArea';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { BottomSheetContentProps } from './types';
import { FieldRef } from '../types';

const WorkField = forwardRef<FieldRef>((_, ref) => {
  const { data: workplace = '' } = useUserDetailsQuery({
    select: (userData) => userData.work ?? '',
    notifyOnChangeProps: ['data'],
  });

  const hasData = workplace.length > 0;

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save work. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateWork = (newWorkplace: string) => {
    mutate({ work: newWorkplace });
  };

  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const openMenuSheet = () => menuSheetRef.current?.present();

  const closeMenuAndDeleteWork = () => {
    menuSheetRef.current?.dismiss();
    mutate({ work: '' });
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
            label="I work at"
            value={workplace}
            onEdit={openMenuSheet}
          />
        </Stack>
      </Show>

      <BottomSheet ref={bottomSheetRef} name="workSheet">
        <BottomSheetContent initialValue={workplace} onSave={updateWork} />
      </BottomSheet>

      <BottomMenuSheet ref={menuSheetRef}>
        <View style={styles.menu}>
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndOpenBottomSheet}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              Change work
            </StyledText>
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.menuOption} onPress={closeMenuAndDeleteWork}>
            <StyledText style={styles.deleteOptionText} variant="b1-m">
              Remove this section
            </StyledText>
          </Pressable>
        </View>
      </BottomMenuSheet>
    </>
  );
});

const BottomSheetContent = ({
  initialValue,
  onSave,
}: BottomSheetContentProps) => {
  const { dismiss } = useBottomSheetModal();

  const [workplace, setWorkplace] = useState<string>('');
  const isWorkplaceEmpty = workplace.length === 0;
  const saveWorkplaceAndCloseSheet = () => {
    dismiss('workSheet');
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
    <Stack gap={dimensions[7]} style={styles.bottomSheet}>
      <Stack gap={dimensions[6]} style={styles.bottomSheetContent}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          Add Work
        </OutlinedText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextArea
            defaultValue={initialValue}
            label="I work at"
            onBlur={blurHandler}
            onChangeText={setWorkplace}
            onFocus={focusHandler}
          />
        </View>
      </Stack>

      <View style={styles.bottomSheetFooter}>
        <Button
          colorScheme="purple"
          isDisabled={isWorkplaceEmpty}
          label="Save"
          size="sm"
          variant="primary"
          onPress={saveWorkplaceAndCloseSheet}
        />
      </View>
    </Stack>
  );
};

export default WorkField;
