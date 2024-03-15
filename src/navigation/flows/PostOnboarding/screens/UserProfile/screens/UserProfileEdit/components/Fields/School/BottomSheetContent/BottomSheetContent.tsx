import { useState } from 'react';
import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import { BaseButton, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import TextArea from '../../../TextArea';
import { colors } from '@foundation';

const BottomSheetContent = ({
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
        <StyledText style={{ alignSelf: 'flex-start' }} variant="h4">
          {initialValue?.length === 0
            ? 'Add your college'
            : 'Update your college'}
        </StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextArea
            autoFocus
            isSingleLine
            blurOnSubmit={false}
            defaultValue={initialValue}
            label="Bangalore University"
            maxLength={60}
            placeholder={'Enter your college'}
            placeholderTextColor={colors.mediumGray}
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
          variant="white"
          onPress={saveCollegeAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default BottomSheetContent;
