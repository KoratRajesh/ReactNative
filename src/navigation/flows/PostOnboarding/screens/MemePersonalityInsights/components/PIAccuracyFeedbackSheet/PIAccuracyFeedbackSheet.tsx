import { useState } from 'react';
import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { BaseButton, StyledText, TextField } from '@components';
import styles from './styles';
import type { Props } from './types';

const PIAccuracyFeedbackSheet = ({ onSubmit, isLoading }: Props) => {
  const [feedback, setFeedback] = useState<string>('');
  const saveCollegeAndCloseSheet = () => {
    onSubmit(feedback);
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
        <StyledText variant="h3">Your feedback matters</StyledText>
        <StyledText variant="b2-m">
          It seems the insights aren’t very accurate. Let us know how we can
          improve.
        </StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextField
            autoFocus
            blurOnSubmit={false}
            maxLength={60}
            placeholder={'Write your feedback..'}
            onBlur={blurHandler}
            onChangeText={setFeedback}
            onFocus={focusHandler}
          />
        </View>
      </View>
      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isLoading}
          isLoading={isLoading}
          label="Submit"
          size="sm"
          onPress={saveCollegeAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default PIAccuracyFeedbackSheet;
