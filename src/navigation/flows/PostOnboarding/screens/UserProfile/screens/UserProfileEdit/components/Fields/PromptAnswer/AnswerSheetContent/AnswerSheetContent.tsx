import { useState } from 'react';
import { View } from 'react-native';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';

import { Button, Show, StyledText } from '@components';
import TextArea from '../../../TextArea';

import styles from './styles';

import type { AnswerFormProps, Props } from './types';

const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AnswerSheetContent = (props: Props) => {
  const { selectedPrompt } = props;
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText style={styles.headerSubtitle} variant="h3">
          {selectedPrompt}
        </StyledText>
      </View>

      <AnswerForm {...props} />
    </View>
  );
};

const AnswerForm = ({ onSubmit, initialAnswer = '' }: AnswerFormProps) => {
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

  const [answer, setAnswer] = useState(initialAnswer);
  const isEmpty = answer.length === 0;
  const saveAnswer = () => {
    onSubmit(answer);
  };

  const remainingCharacters = ANSWER_MAX_LENGTH - answer.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  return (
    <View style={styles.answerForm}>
      <View style={styles.answerBoxWrapper}>
        <TextArea
          blurOnSubmit
          defaultValue={initialAnswer}
          maxLength={ANSWER_MAX_LENGTH}
          placeholder={`Type your answer..`}
          onBlur={blurHandler}
          onChangeText={setAnswer}
          onFocus={focusHandler}
          onSubmitEditing={saveAnswer}
        />
      </View>

      <View style={styles.footer}>
        <Show fallback={<View />} when={isRemainingCharNotMoreThan50}>
          <StyledText style={styles.remainingCharacters} variant="b1-m">
            {remainingCharacters == 0
              ? 'Great! Looks good'
              : `${remainingCharacters} characters left`}
          </StyledText>
        </Show>

        <Button
          colorScheme="purple"
          isDisabled={isEmpty}
          label="Save"
          size="sm"
          variant="primary"
          onPress={saveAnswer}
        />
      </View>
    </View>
  );
};

export default AnswerSheetContent;
