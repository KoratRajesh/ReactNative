import { useState } from 'react';
import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import { BaseButton, StyledText, TextField } from '@components';

import styles from './styles';

import type { Props } from './types';

const BottomSheetContent = ({
  isForUpdate,
  initialValue,
  onSave,
  // onClose,
  isLoading,
}: Props) => {
  const [college, setCollege] = useState<string>(initialValue ?? '');
  const isCollegeEmpty = college.length === 0;
  const saveCollegeAndCloseSheet = () => {
    // onClose();
    onSave(college);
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
        <StyledText variant="h3">
          {isForUpdate ? 'Update your college' : 'Add your college'}
        </StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextField
            autoFocus
            blurOnSubmit={false}
            defaultValue={initialValue}
            maxLength={60}
            placeholder={'Bangalore University'}
            onBlur={blurHandler}
            onChangeText={setCollege}
            onFocus={focusHandler}
          />
        </View>
      </View>

      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isCollegeEmpty || isLoading}
          isLoading={isLoading}
          label="Save"
          size="sm"
          onPress={saveCollegeAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default BottomSheetContent;
