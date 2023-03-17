import { useState } from 'react';

import { View } from 'react-native';

import {
  useBottomSheetInternal,
  useBottomSheetModal,
} from '@gorhom/bottom-sheet';

import { DescriptionInput, StyledText } from '@components';
import styles from './styles';
import { AnswerProps } from './types';

const BottomSheetContent = ({ question, onSave }: AnswerProps) => {
  const { dismiss } = useBottomSheetModal();
  const [answer, setAnswer] = useState<string>('');
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const saveAnswerAndCloseSheet = () => {
    dismiss('answerSheet');
    onSave(answer);
  };
  //TODO Fix bottom sheet not dismissing on save
  return (
    <View style={styles.bottomSheet}>
      <View style={styles.bottomSheetContent}>
        <StyledText>{question}</StyledText>
        <View style={styles.bottomSheetBodyWrapper}>
          <DescriptionInput
            autoFocus
            placeholder="Say something"
            onBlur={blurHandler}
            onChangeText={setAnswer}
            onFocus={focusHandler}
            onSubmit={saveAnswerAndCloseSheet}
          />
        </View>
      </View>
    </View>
  );
};

export default BottomSheetContent;
