import { useState } from 'react';
import { View } from 'react-native';
import {
  useBottomSheetInternal,
  useBottomSheetModal,
} from '@gorhom/bottom-sheet';

import { Button, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import TextArea from '../../../TextArea';

const BottomSheetContent = ({ initialValue, onSave }: Props) => {
  const { dismiss } = useBottomSheetModal();

  const [college, setCollege] = useState<string>('');
  const isCollegeEmpty = college.length === 0;
  const saveCollegeAndCloseSheet = () => {
    dismiss('schoolSheet');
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
            isSingleLine
            defaultValue={initialValue}
            label="Bangalore University"
            maxLength={30}
            onBlur={blurHandler}
            onChangeText={setCollege}
            onFocus={focusHandler}
          />
        </View>
      </View>

      <View style={styles.bottomSheetFooter}>
        <Button
          colorScheme="purple"
          isDisabled={isCollegeEmpty}
          label="Save"
          size="sm"
          variant="primary"
          onPress={saveCollegeAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default BottomSheetContent;
