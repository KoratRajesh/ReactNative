import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import { Keyboard, View } from 'react-native';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import type { BottomSheetContentProps, Props } from './types';
import type { FieldRef } from '../types';
import TextArea from '../../TextArea';
import { colors } from '@foundation';
import styles from './styles';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import Toast from 'react-native-toast-message';

const WorkField = forwardRef<FieldRef, Props>(({ onSave }, ref) => {
  const { data: workplace = '' } = useUserDetailsQuery({
    select: (userData) => userData.work ?? '',
    notifyOnChangeProps: ['data'],
  });

  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onError: () => {
      Toast.show({
        text1: 'Failed to save work. Please try again later.',
        type: 'warningToast',
      });
    },
    onSuccess: () => {
      if (workplace.length) onSave();
    },
  });
  const updateWork = async (newWorkplace: string) => {
    await mutateAsync({ work: newWorkplace });
    // Keyboard.dismiss();
    onClose();
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const onclickEdit = () => {
    bottomSheetRef.current?.present();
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
